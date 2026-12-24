// player.js: the local player's body. Each frame it turns the input snapshot into the true aim and
// into a command for stepBody (src/sim/move.js, the one body simulation), and adds what move.js leaves
// to whoever drives a body: slide, lean, vault and climb, the hard landing with its limp, the safe roll,
// the aim state. Numbers and rules: docs/spec/weapons_actions_input.md sections 9 and 10, camera.md 6, 7.4, 15.
//
// Exports
//   createPlayer(world, settings) -> player       world: getWorld(mapId); settings: unused for now (may be null)
//     player.body                   the body (move.js newBody): feet x, y, z, velocity, on, cr, ...
//     player.yaw, player.pitch      the true aim, radians (yaw 0 looks toward -Z; pitch up is +). Bullets fly
//                                   along it. Writable: recoil adds to them (or use addLook, which clamps).
//     player.lean                   -1 full left .. +1 full right (a spring; the camera and the muzzle follow)
//     player.aim                    0 hip .. 1 sights up (reaches 1 in opts.aimTime seconds)
//     player.alive                  boolean
//     player.state                  'ground' | 'air' | 'slide' | 'climb' | 'roll' | 'dead'
//     player.speedScale             top-speed factor used when opts.speedScale is not given (default 1)
//     player.flags                  what the weapon system, the HUD and the sound need to know:
//         canFire      false while sprinting, climbing, rolling or dead
//         weaponDown   the gun is out of the picture: sprinting, rolling, the first 86 % of a climb
//         sprinting, crouched, sliding, climbing, rolling, aiming, onGround, hurt (hard landing or limp)
//         one frame each: jumped, landed (with landSpeed m/s and fell m), slideStart, climbStart, hand (a
//         hand lands on the edge), rollStart, hardLand
//     player.update(dt, snap, opts) once per frame. snap: input.frame(). opts (all optional):
//         frozen      true: look only (no movement, no actions)
//         aimTime     seconds for the sights to come up (the weapon's; default 0.25)
//         speedScale  top-speed factor: weapon Mobility / 4.5 times the armour's pace
//         canAim      false: the aim key is ignored (bare hands, weapon change)
//     player.spawn(x, y, z, yaw)    puts the body there, standing still, alive, looking along yaw
//     player.kill(dirX, dirZ)       the body dies; (dirX, dirZ) is the way the killing shot flew (toward the
//                                   body), so the fallen camera can turn to where it came from; may be 0, 0
//     player.eye(out) -> out        { x, y, z }: where the aim starts (the chest camera at rest: with the
//                                   crouch and the lean, without bob or shake). Shots start here.
//     player.report(out) -> out     the protocol's input fields: p [x, y, z], yw, pt, f (1 crouched,
//                                   2 sprinting, 4 aiming, 8 on the ground, 16 lean left, 32 lean right)
//     player.view(out) -> out       everything bodycam.update(dt, s) wants, the optional fields included
//     player.addLook(dYaw, dPitch)  turn the aim (radians, same signs as yaw and pitch), limits applied
//     player.setWorld(world)        another map
//
// Order inside update(): look; timers; a climb in progress moves the body itself (stepBody is paused);
// otherwise the action state machines, the stance and sprint rules, the lean spring, the jump key (a vault
// when an edge is in front, else a jump), one stepBody call, and the landing (roll, hard landing).

import {
  BODY_R, BODY_H, BODY_H_CROUCH, STEP_H, SPEED_WALK, SPEED_SPRINT, SPEED_CROUCH,
} from '../sim/const.js';
import { newBody, stepBody, bodyEyeY } from '../sim/move.js';
import { rayWorld, groundY, bodyFits, RAY_BODY, RAY_ANY } from '../sim/world.js';
import { BODYCAM_MOUNT_UP, BODYCAM_MOUNT_FWD } from './bodycam.js';

const D2R = Math.PI / 180;
const PI = Math.PI;
const TAU = Math.PI * 2;

// ---- look (camera.md section 6) -----------------------------------------------------------------------------
const LOOK_DOWN_LIMIT = -55 * D2R;        // C:1188-1191  ViewPitchMin = -LookDownLimit
const LOOK_UP_LIMIT = 89.9 * D2R;         // E: PlayerCameraManager.cpp:57-58 (the engine default)
const CLIMB_LOOK_YAW = 40 * D2R;          // A:1730-1738, H:916-920
const CLIMB_LOOK_PITCH = [-45 * D2R, 35 * D2R];

// ---- lean (weapons_actions_input.md 10.6; camera.md 5.3, 7.4, 10) ------------------------------------------
const LEAN_FREQUENCY = 6;                 // H:731, I:71   rad/s
const LEAN_DAMPING = 0.9;                 // H:734, I:72
const LEAN_LIMIT = 1.15;                  // C:960-961
const LEAN_MOVE_SPEED_SCALE = 0.75;       // H:738
const LEAN_OFFSET = 0.70;                 // H:719   m sideways at full lean
const LEAN_DROP = 0.08;                   // H:723
const LEAN_FORWARD = 0.06;                // H:727
const LEAN_BALL = 0.17;                   // C:1690-1712 (12 cm there; ours: the wide lens's near corners need the room)
const LEAN_STOP_SHORT = 0.02;             // C:1690-1712

// ---- sprint, aim (10.1, 8.1) -------------------------------------------------------------------------------
const SPRINT_FORWARD_MIN = 0.5;           // FPC:13956  forward input at or under this ends a sprint
const SPRINT_TO_AIM = 0.1;                // FPC:14159-14167  seconds after a sprint before the sights rise
const AIM_TIME_DEFAULT = 0.25;            // ours: used when the weapon system passes no aimTime

// ---- slide (10.3) -------------------------------------------------------------------------------------------
const SLIDE_MIN_SPEED = 0.8;              // I:132-143  times the walking top speed
const SLIDE_TIME = 1.2;                   // R:24 "about 1 s" (ours: contract 3, slides go further)
// The slide's speed track is a binary asset. Known: the peak is at most M * 0.5 * 4 * 0.7 = 6.3 m/s, and
// run, slide, run covers 14.6 m in 3 s against 17.2 m running (R:24). This curve gives 14.6 m.
const SLIDE_SPEED = [7.9, 2.8];           // m/s at the start and the end, Mobility 450 (6.3, 2.1; ours: faster)
const SLIDE_CURVE = 1.35;
const SLIDE_STOP_SPEED = 1.0;             // ours: slower than this (a wall) ends the slide
const SLIDE_RUN_ON_TIME = 0.75;           // A:680-698  the run comes back over this long ...
const SLIDE_RUN_ON_MIN_ACCEL = 1.5;       // ... at no less than 150 cm/s2 ...
const SLIDE_RUN_ON_MAX = 1.5;             // ... for at most this long ...
const SLIDE_RUN_ON_DONE = 0.97;           // ... until this share of the run speed (H:1323)

// ---- falls (10.9; camera.md 5.5, 15) --------------------------------------------------------------------------
const HARD_FALL_HEIGHT = 2.5;             // H:793
const HARD_LAND_HOLD = 0.35;              // H:801
const HARD_LAND_DOWN = 0.2 + HARD_LAND_HOLD;     // A:989-1027  seconds on the knees
const HARD_LAND_GET_UP = 1.1;             // H:804
const HARD_LAND_NO_JUMP = HARD_LAND_DOWN + 0.7 * HARD_LAND_GET_UP;   // A:989-1027  1.32 s
const HARD_LAND_SPEED = [0.06, 0.12];     // A:989-1027  speed factor while down, and at the start of getting up
const LIMP_TIME = 2;                      // H:812
const LIMP_SPEED_SCALE = 0.45;            // H:815
const LIMP_IN = 8;                        // A:1068-1084  per second
const LIMP_OUT = 2.5;
const SAFE_ROLL_WINDOW = 0.5;             // H:827
const SAFE_ROLL_MIN_HEIGHT = 1.5;         // H:831
const SAFE_ROLL_TIME = 0.68;              // H:835, I:93
const SAFE_ROLL_SPEED = 4.13;             // H:838, I:94
const SAFE_ROLL_SLOW = 0.4;               // A:1028-1053  share of the speed lost over the roll
const SAFE_ROLL_OWN_WAY = 0.8;            // A:858-888  m/s: faster than this the roll goes the way the body moves
const LIMP_STRIDE_DIP = 0.45;             // A:1068-1084  the hurt leg's step is this much slower again
const CADENCE = [1.9, 2.9];               // camera.md H:1462: steps a second walking and running ...
const CADENCE_SPEED = [2.8, 5.75];        // ... at these speeds (H:1455, H:1458); the limp dips with the stride
const CADENCE_CROUCH = 0.8;               // camera.md 7.2 (C:1267-1291)
const CADENCE_LIMP = 0.8;                 // camera.md 7.2 (C:1267-1291)

// ---- vault and climb (10.8) ---------------------------------------------------------------------------------------
const VAULT_REACH = 0.75;                 // I:98-129  ahead of the body's surface
const VAULT_PROBE_EXTRA = 0.25;           // A:1143-1523  probe length = radius + reach + this
const VAULT_FACING = Math.cos(40 * D2R);  // VaultFacingAngle
const VAULT_WALL_NORMAL_Y = 0.35;         // A:1143-1523  a wall's normal is near horizontal
const VAULT_SILL = [0.45, 1.35];          // VaultSillHeight: edge above the feet, from the ground
const VAULT_AIR_SILL = [-0.2, 1.5];       // VaultAirSillHeight
const VAULT_GROUND_PROBES = [0.30, 0.55, 0.80, 1.05, 0.12];              // A:1143-1523  heights above the feet
const VAULT_AIR_PROBES = [0.30, 0.05, -0.20, 0.55, 0.80, 1.05, 1.30];
const VAULT_MIN_OPENING = 0.6;            // VaultMinOpening: free height above the edge
const VAULT_MIN_WIDTH = 0.56;             // VaultMinWidth (the hand hold, VaultMinHold 0.36, lies inside it)
const VAULT_MAX_DEPTH = 1.2;              // VaultMaxDepth: thickest thing vaulted over
const VAULT_STAND_DEPTH = 0.6;            // VaultStandDepth: a top this deep is climbed onto
const VAULT_STEP_DOWN = 1.6;              // VaultStepDown: a deeper floor behind is a hang and drop
const VAULT_PASS_HEIGHT = 0.48;           // VaultPassHeight
const VAULT_HANG = 0.8;                   // VaultHang
const VAULT_MAX_SIDE = 0.7;               // VaultMaxSide
const VAULT_TIME = [0.27, 0.8];           // VaultTime (I:105: 0.5, 1.55; ours: contract 3, about half): lowest to highest edge
const VAULT_STEP_TIME = 0.2;              // VaultStepTime (0.36): a very low edge
const VAULT_TIME_CURVE = 2;               // VaultTimeCurve
const VAULT_OPEN_TOP_TIME = 0.75;         // VaultOpenTopTime
const VAULT_OPEN_TOP = 2.5;               // an opening taller than this is "open"
const VAULT_SAVE_FALL = 1.1;              // VaultSaveFall
const VAULT_SAVE_SPEED = 6.2;             // VaultSaveSpeed
const VAULT_KEY_BUFFER = 0.35;            // H:936
const VAULT_HANDS = [0.07, 0.25, 0.47, 0.66];      // A:1715-1898  when the hands touch
const VAULT_WEAPON_BACK = 0.86;           // A:1715-1898
const VAULT_LET_GO_TIME = 0.1;            // A:1674-1713 (0.16)
const VAULT_END_SPEED = [0.4, 1.3, -0.5]; // A:1959-1999  m/s: forward onto ground; forward and down for a drop
// Ours: how the simple edge test and the path are laid out (the source's keyframes are not in the spec).
const VAULT_MIN_DIST = 0.3;               // a hit nearer than this is what the body stands on, not a wall
const VAULT_EDGE_IN = 0.04;               // where the top is measured: this far past the face
const VAULT_EDGE_TOL = 0.1;               // the top may differ by this much and still be one flat edge
const VAULT_SCAN_STEP = 0.05;
const VAULT_STAND_IN = [0.32, 0.45, 0.56];        // how far past the edge the body ends up
const VAULT_SHIFTS = [0, 0.14, -0.14, 0.28, -0.28, 0.42, -0.42, 0.56, -0.56, VAULT_MAX_SIDE, -VAULT_MAX_SIDE];
const CLIMB_LIFT_END = 0.62;              // share of the time by which the feet are level with the edge
const CLIMB_ALONG_START = 0.5;            // the body starts going over the edge here (the feet are then
                                          // within 8 % of the top: nothing passes through the wall)
const CLIMB_LET_GO_UNTIL = 0.6;           // crouch lets go before this share of the move
const CLIMB_TUCK = [0.15, 0.5, 0.72, 0.98];       // the body folds up between the first two shares of the
                                          // move and unfolds between the last two (the camera's stance follows)
const CLIMB_HANG_FROM = 0.85;             // a hang and drop lowers the body over the last of the move
const CLIMB_TIME_MIN = 0.15;              // A:1586-1672 (0.25)
const SLIDE_STOP_GRACE = 0.15;            // seconds before a slow slide counts as stopped
const REPORT_LEAN = 0.3;                  // the lean flags of the protocol are set past this much lean

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;

function smoothStep(a, b, x) {
  if (x < a) return 0;
  if (x >= b) return 1;
  const t = (x - a) / (b - a);
  return t * t * (3 - 2 * t);
}

function easeInOut(a, e) {
  return a < 0.5 ? 0.5 * Math.pow(2 * a, e) : 1 - 0.5 * Math.pow(2 - 2 * a, e);
}

function wrapPi(a) {
  a %= TAU;
  if (a > PI) a -= TAU;
  else if (a < -PI) a += TAU;
  return a;
}

// camera.md section 3: the source's spring, 240 steps a second.
function springStep(s, target, omega, zeta, dt) {
  if (dt <= 0) return;
  const steps = Math.min(Math.max(Math.ceil(dt * 240 - 1e-9), 1), 30);
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    s.v += (-omega * omega * (s.x - target) - 2 * zeta * omega * s.v) * h;
    s.x += s.v * h;
  }
}

const NO_OPTS = {};
const IDLE = { mx: 0, mz: 0, yaw: 0, jump: false, crouch: false, sprint: false, ads: false, scale: 1 };

export function createPlayer(world0, settings) {
  void settings;
  let world = world0;
  const cmd = { mx: 0, mz: 0, yaw: 0, jump: false, crouch: false, sprint: false, ads: false, scale: 1 };
  const hit = { t: 0, nx: 0, ny: 0, nz: 0, i: -1, surf: 0 };
  const vault = { x1: 0, z1: 0, top: 0, mode: '', endCrouch: false, hang: 0, openTop: false, mx: 0, mz: 0 };
  const climb = {
    x0: 0, y0: 0, z0: 0, x1: 0, z1: 0, top: 0, hang: 0, mode: '', endCrouch: false, yaw: 0, dirX: 0, dirZ: 0,
    t: 0, dur: 1, caught: false, letGo: -1, lx: 0, ly: 0, lz: 0,
  };
  const leanSpring = { x: 0, v: 0 };

  let action = '';                // '' | 'hard' | 'roll' | 'climb'
  let actionTime = 0;
  let severity = 1;
  let sliding = false;
  let slideTime = 0;
  let slideYaw = 0;
  let runOn = -1;                 // seconds since a slide ended with the run going on; -1: none
  let runOnFrom = 0;
  let limpLeft = 0;
  let limpAlpha = 0;
  let stride = 0;
  let rollYaw = 0;
  let rollSpeed = 0;
  let rollArm = 0;                // seconds left in which a crouch pressed in the air makes the landing a roll
  let vaultBuffer = 0;
  let prevSprint = false;
  let standOverride = false;      // a sprint started while crouch was held: the body stands
  let aimCooldown = 0;
  let aimFlag = false;
  let leanRoom = 1;
  let killYaw = NaN;
  let lookDX = 0;
  let lookDY = 0;
  let clock = 0;
  let letGoFrame = false;

  const flags = {
    canFire: true, weaponDown: false, sprinting: false, crouched: false, sliding: false, climbing: false,
    rolling: false, aiming: false, onGround: true, hurt: false,
    jumped: false, landed: false, landSpeed: 0, fell: 0, slideStart: false, climbStart: false, hand: false,
    rollStart: false, hardLand: false,
  };

  const p = {
    body: newBody(0, world ? world.floorY : 0, 0),
    yaw: 0,
    pitch: 0,
    lean: 0,
    aim: 0,
    alive: true,
    state: 'ground',
    speedScale: 1,
    flags,
    update,
    spawn,
    kill,
    eye,
    report,
    view,
    addLook,
    setWorld,
  };

  function setWorld(w) {
    world = w;
  }

  function clearActions() {
    action = '';
    actionTime = 0;
    severity = 1;
    sliding = false;
    slideTime = 0;
    runOn = -1;
    limpLeft = 0;
    limpAlpha = 0;
    stride = 0;
    rollArm = 0;
    vaultBuffer = 0;
    prevSprint = false;
    standOverride = false;
    aimCooldown = 0;
    aimFlag = false;
    leanRoom = 1;
    leanSpring.x = 0;
    leanSpring.v = 0;
    climb.letGo = -1;
    p.lean = 0;
    p.aim = 0;
  }

  function spawn(x, y, z, yaw) {
    Object.assign(p.body, newBody(x, y, z));
    p.yaw = yaw || 0;
    p.pitch = 0;
    p.alive = true;
    killYaw = NaN;
    clearActions();
    setFlags();
  }

  function kill(dirX, dirZ) {
    if (!p.alive) return;
    p.alive = false;
    const dx = +dirX || 0;
    const dz = +dirZ || 0;
    killYaw = dx * dx + dz * dz > 1e-9 ? Math.atan2(dx, dz) : NaN;
    if (action === 'climb') {
      p.body.on = 0;
      p.body.vx = 0;
      p.body.vy = 0;
      p.body.vz = 0;
      p.body.pk = p.body.y;
    }
    clearActions();
    setFlags();
  }

  function addLook(dYaw, dPitch) {
    p.yaw += +dYaw || 0;
    p.pitch = clamp(p.pitch + (+dPitch || 0), LOOK_DOWN_LIMIT, LOOK_UP_LIMIT);
  }

  // ---- the lens's room for the lean: a ball swept from the chest out to where the lean puts the lens (sideways and a
  // little forward), as five rays: its middle, top, bottom, front and back (camera.md section 10; C:1690-1712). A
  // corner or a door leaf ahead and to the side stops it as well as a wall at the side.
  const leanOffs = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  function measureLeanRoom() {
    const L = p.lean;
    const a = Math.abs(L);
    const wanted = a * LEAN_OFFSET;
    if (wanted < 1e-4 || !world) return 1;
    const b = p.body;
    const sy = Math.sin(p.yaw);
    const cy = Math.cos(p.yaw);
    const side = L > 0 ? 1 : -1;
    const fw = a * LEAN_FORWARD;
    let dx = cy * side * wanted - sy * fw;
    let dz = -sy * side * wanted - cy * fw;
    const len = Math.sqrt(dx * dx + dz * dz);
    dx /= len;
    dz /= len;
    const ox = b.x - sy * BODYCAM_MOUNT_FWD;
    const oz = b.z - cy * BODYCAM_MOUNT_FWD;
    const oy = bodyEyeY(b) + BODYCAM_MOUNT_UP - a * LEAN_DROP;
    const o = leanOffs;
    // [x, y, z] of each ray's start from the chest: the middle, up, down, ahead (the look), behind
    o[3 + 1] = LEAN_BALL; o[6 + 1] = -LEAN_BALL;
    o[9] = -sy * LEAN_BALL; o[11] = -cy * LEAN_BALL;
    o[12] = sy * LEAN_BALL; o[14] = cy * LEAN_BALL;
    let near = Infinity;
    for (let k = 0; k < 15; k += 3) {
      if (rayWorld(world, ox + o[k], oy + o[k + 1], oz + o[k + 2], dx, 0, dz, len + LEAN_BALL, hit, RAY_ANY) && hit.t < near) near = hit.t;
    }
    if (near === Infinity) return 1;
    return clamp(Math.max(near - LEAN_BALL - LEAN_STOP_SHORT, 0) / len, 0, 1);
  }

  // ---- vault and climb: is there an edge in front that the body can get onto or over? -------------------------
  // Nothing of the three rows of rays across the body's width, from (x, z) along (dx, dz), meets anything.
  function openWay(x, z, dx, dz, tx, tz, len, y0, y1, y2) {
    const half = VAULT_MIN_WIDTH / 2;
    for (let i = 0; i < 3; i++) {
      const y = i === 0 ? y1 : i === 1 ? y0 : y2;
      for (let j = 0; j < 3; j++) {
        const s = j === 0 ? 0 : j === 1 ? half : -half;
        if (rayWorld(world, x + tx * s, y, z + tz * s, dx, 0, dz, len, null, RAY_BODY)) return false;
      }
    }
    return true;
  }

  // One wall, met at distance t along the look; (mx, mz) points into it. Fills out when the body can go.
  function tryWall(t, cosA, mx, mz, inAir, out) {
    const b = p.body;
    const range = inAir ? VAULT_AIR_SILL : VAULT_SILL;
    const dperp = t * cosA;                 // from the body's middle straight to the face
    const tx = mz;
    const tz = -mx;
    const qx = b.x + mx * dperp;
    const qz = b.z + mz * dperp;
    const yMax = b.y + range[1] + 0.02;
    const half = VAULT_MIN_WIDTH / 2;
    // What the body would come down on where it is: an edge it could simply walk onto is no climb.
    const under = inAir ? groundY(world, b.x, b.z, b.y + STEP_H, BODY_R) : b.y;
    for (let si = 0; si < VAULT_SHIFTS.length; si++) {
      const shift = VAULT_SHIFTS[si];
      const ex = qx + tx * shift;           // on the face
      const ez = qz + tz * shift;
      const ix = ex + mx * VAULT_EDGE_IN;   // just past it
      const iz = ez + mz * VAULT_EDGE_IN;
      const top = groundY(world, ix, iz, yMax, 0);
      const sill = top - b.y;
      if (sill < range[0] - 1e-3 || sill > range[1] + 1e-3) continue;
      if (inAir && top - under <= STEP_H) continue;
      // a flat edge for both hands, as wide as the body
      if (Math.abs(groundY(world, ix + tx * half, iz + tz * half, top + VAULT_EDGE_TOL, 0) - top) > VAULT_EDGE_TOL) continue;
      if (Math.abs(groundY(world, ix - tx * half, iz - tz * half, top + VAULT_EDGE_TOL, 0) - top) > VAULT_EDGE_TOL) continue;
      // the column over the body is free up to the edge
      if (!bodyFits(world, b.x, top, b.z, BODY_R - 0.03, BODY_H_CROUCH)) continue;
      // how deep the top is
      let depth = 0;
      for (let d = 0.1; d <= VAULT_MAX_DEPTH + VAULT_SCAN_STEP; d += VAULT_SCAN_STEP) {
        if (Math.abs(groundY(world, ex + mx * d, ez + mz * d, top + VAULT_EDGE_TOL, 0) - top) > VAULT_EDGE_TOL) break;
        depth = d;
      }
      const sx = ex - mx * dperp;           // beside the body, on the line the climb takes
      const sz = ez - mz * dperp;
      if (depth >= VAULT_STAND_DEPTH) {
        // onto it: a place to stand (or at least to crouch) past the edge, and a free opening to get there
        for (let k = 0; k < VAULT_STAND_IN.length; k++) {
          const inn = VAULT_STAND_IN[k];
          if (inn > depth) break;
          const x1 = ex + mx * inn;
          const z1 = ez + mz * inn;
          if (groundY(world, x1, z1, top + 0.05, BODY_R) < top - 0.03) continue;
          const stand = bodyFits(world, x1, top, z1, BODY_R, BODY_H);
          if (!stand && !bodyFits(world, x1, top, z1, BODY_R, BODY_H_CROUCH)) continue;
          if (!bodyFits(world, (b.x + x1) * 0.5, top, (b.z + z1) * 0.5, BODY_R - 0.05, BODY_H_CROUCH)) continue;
          if (!openWay(sx, sz, mx, mz, tx, tz, dperp + inn + 0.2, top + 0.08, top + VAULT_MIN_OPENING * 0.55, top + VAULT_MIN_OPENING - 0.02)) continue;
          out.x1 = x1;
          out.z1 = z1;
          out.top = top;
          out.mode = 'stand';
          out.endCrouch = !stand;
          out.hang = 0;
          out.openTop = false;
          out.mx = mx;
          out.mz = mz;
          return true;
        }
      }
      if (depth <= VAULT_MAX_DEPTH) {
        // over it: the body ends clear of the far side and drops from there
        const far = depth + VAULT_SCAN_STEP + BODY_R + 0.12;
        const x1 = ex + mx * far;
        const z1 = ez + mz * far;
        const floor = groundY(world, x1, z1, top + 0.05, BODY_R);
        if (floor > top - 0.1) continue;
        const hang = top - floor > VAULT_STEP_DOWN ? VAULT_HANG : 0;
        if (!bodyFits(world, x1, top - hang, z1, BODY_R, BODY_H_CROUCH)) continue;
        if (!openWay(sx, sz, mx, mz, tx, tz, dperp + far, top + 0.08, top + VAULT_PASS_HEIGHT * 0.6, top + VAULT_PASS_HEIGHT)) continue;
        out.x1 = x1;
        out.z1 = z1;
        out.top = top;
        out.mode = 'over';
        out.endCrouch = false;
        out.hang = hang;
        out.openTop = !rayWorld(world, ex + mx * depth * 0.5, top + 0.05, ez + mz * depth * 0.5, 0, 1, 0, VAULT_OPEN_TOP, null, RAY_BODY);
        out.mx = mx;
        out.mz = mz;
        return true;
      }
    }
    return false;
  }

  function findVault(inAir, out) {
    if (!world) return false;
    const b = p.body;
    const fx = -Math.sin(p.yaw);
    const fz = -Math.cos(p.yaw);
    const probes = inAir ? VAULT_AIR_PROBES : VAULT_GROUND_PROBES;
    const reach = BODY_R + VAULT_REACH + VAULT_PROBE_EXTRA;
    let lastT = -1;
    let lastNX = 0;
    let lastNZ = 0;
    for (let i = 0; i < probes.length; i++) {
      if (!rayWorld(world, b.x, b.y + probes[i], b.z, fx, 0, fz, reach, hit, RAY_BODY)) continue;
      if (hit.t < VAULT_MIN_DIST || Math.abs(hit.ny) > VAULT_WALL_NORMAL_Y) continue;
      const nl = Math.hypot(hit.nx, hit.nz);
      const mx = -hit.nx / nl;
      const mz = -hit.nz / nl;
      const cosA = mx * fx + mz * fz;
      if (cosA < VAULT_FACING) continue;
      // the same face again, a little higher: already tried
      if (lastT >= 0 && Math.abs(hit.t - lastT) < 0.02 && Math.abs(mx - lastNX) + Math.abs(mz - lastNZ) < 0.02) continue;
      lastT = hit.t;
      lastNX = mx;
      lastNZ = mz;
      if (tryWall(hit.t, cosA, mx, mz, inAir, out)) return true;
    }
    return false;
  }

  function startClimb(v) {
    const b = p.body;
    const sill = v.top - b.y;
    let dur = sill <= VAULT_SILL[0]
      ? lerp(VAULT_STEP_TIME, VAULT_TIME[0], clamp(sill / VAULT_SILL[0], 0, 1))
      : lerp(VAULT_TIME[0], VAULT_TIME[1], Math.pow(clamp((sill - VAULT_SILL[0]) / (VAULT_SILL[1] - VAULT_SILL[0]), 0, 1), VAULT_TIME_CURVE));
    if (v.mode === 'over' && v.openTop) dur *= VAULT_OPEN_TOP_TIME;
    const caught = !b.on && (b.pk - b.y >= VAULT_SAVE_FALL || -b.vy >= VAULT_SAVE_SPEED);
    if (caught) dur = Math.max(dur, VAULT_TIME[1]);
    climb.dur = Math.max(dur, CLIMB_TIME_MIN);
    climb.t = 0;
    climb.x0 = b.x;
    climb.y0 = b.y;
    climb.z0 = b.z;
    climb.x1 = v.x1;
    climb.z1 = v.z1;
    climb.top = v.top;
    climb.hang = v.hang;
    climb.mode = v.mode;
    climb.endCrouch = v.endCrouch;
    climb.dirX = v.mx;
    climb.dirZ = v.mz;
    climb.yaw = Math.atan2(-v.mx, -v.mz);
    climb.caught = caught;
    climb.letGo = -1;
    action = 'climb';
    actionTime = 0;
    sliding = false;
    runOn = -1;
    vaultBuffer = 0;
    rollArm = 0;
    b.on = 0;
    b.vx = 0;
    b.vy = 0;
    b.vz = 0;
    b.land = 0;
    b.fell = 0;
    b.stepped = 0;
    b.spr = 0;
    flags.climbStart = true;
  }

  function releaseBody(b, on, vx, vy, vz) {
    b.on = on;
    b.vx = vx;
    b.vy = vy;
    b.vz = vz;
    b.pk = b.y;
    b.jmp = 0;
    b.jb = 0;
    b.ct = 0;
    b.sl = 0;
    b.land = 0;
    b.fell = 0;
    b.stepped = 0;
    action = '';
    actionTime = 0;
  }

  // The body is carried along a short curve: straight up beside the wall until the feet are almost level
  // with the edge, then over it, tucked, and up onto its feet (or, going over, out past the far side).
  function advanceClimb(dt, letGoKey) {
    const b = p.body;
    const c = climb;
    if (c.letGo >= 0) {
      c.letGo += dt;
      const u = clamp(c.letGo / VAULT_LET_GO_TIME, 0, 1);
      b.x = lerp(c.lx, c.x0, u);
      b.y = lerp(c.ly, c.y0, u);
      b.z = lerp(c.lz, c.z0, u);
      if (u >= 1) {
        releaseBody(b, 0, 0, 0, 0);
        letGoFrame = true;
      }
      return;
    }
    const before = c.t / c.dur;
    if (letGoKey && before < CLIMB_LET_GO_UNTIL) {
      c.letGo = 0;
      c.lx = b.x;
      c.ly = b.y;
      c.lz = b.z;
      letGoFrame = true;
      return;
    }
    c.t += dt;
    actionTime = c.t;
    const A = Math.min(c.t / c.dur, 1);
    for (let i = 0; i < VAULT_HANDS.length; i++) {
      if (before < VAULT_HANDS[i] && A >= VAULT_HANDS[i]) flags.hand = true;
    }
    const lift = easeInOut(clamp(A / CLIMB_LIFT_END, 0, 1), 2);
    const alongEnd = c.hang > 0 ? CLIMB_HANG_FROM : 1;
    const along = smoothStep(CLIMB_ALONG_START, alongEnd, A);
    const x = lerp(c.x0, c.x1, along);
    const z = lerp(c.z0, c.z1, along);
    let y = lerp(c.y0, c.top, lift);
    if (c.hang > 0) y -= c.hang * smoothStep(CLIMB_HANG_FROM, 1, A);
    b.vx = (x - b.x) / dt;
    b.vy = (y - b.y) / dt;
    b.vz = (z - b.z) / dt;
    b.x = x;
    b.y = y;
    b.z = z;
    b.on = 0;
    const tuck = smoothStep(CLIMB_TUCK[0], CLIMB_TUCK[1], A);
    b.cr = c.endCrouch ? tuck : tuck * (1 - smoothStep(CLIMB_TUCK[2], CLIMB_TUCK[3], A));
    if (A >= 1) {
      if (c.mode === 'stand') {
        b.y = Math.max(groundY(world, b.x, b.z, c.top + 0.05, BODY_R), c.top - 0.05);
        b.cr = c.endCrouch ? 1 : 0;
        releaseBody(b, 1, c.dirX * VAULT_END_SPEED[0], 0, c.dirZ * VAULT_END_SPEED[0]);
      } else {
        b.cr = 0;
        releaseBody(b, 0, c.dirX * VAULT_END_SPEED[1], VAULT_END_SPEED[2], c.dirZ * VAULT_END_SPEED[1]);
      }
    }
  }

  function startRoll() {
    const b = p.body;
    const sp = Math.hypot(b.vx, b.vz);
    let dx = -Math.sin(p.yaw);
    let dz = -Math.cos(p.yaw);
    if (sp > SAFE_ROLL_OWN_WAY && b.vx * dx + b.vz * dz >= 0) {
      dx = b.vx / sp;
      dz = b.vz / sp;
    }
    rollSpeed = Math.max(sp, SAFE_ROLL_SPEED);
    rollYaw = Math.atan2(-dx, -dz);
    b.vx = dx * rollSpeed;
    b.vz = dz * rollSpeed;
    action = 'roll';
    actionTime = 0;
    limpLeft = 0;                 // A:865: a roll clears a limp that was still running
    rollArm = 0;
    sliding = false;
    runOn = -1;
    flags.rollStart = true;
  }

  function startHardLanding(height) {
    severity = clamp(0.85 + 0.15 * height / HARD_FALL_HEIGHT, 1, 1.25);
    limpLeft = LIMP_TIME;
    action = 'hard';
    actionTime = 0;
    sliding = false;
    runOn = -1;
    flags.hardLand = true;
  }

  function setFlags() {
    const b = p.body;
    const alive = p.alive;
    const climbing = action === 'climb';
    const rolling = action === 'roll';
    p.state = !alive ? 'dead' : climbing ? 'climb' : rolling ? 'roll' : sliding ? 'slide' : b.on ? 'ground' : 'air';
    flags.sprinting = alive && !!b.spr;
    flags.crouched = b.cr > 0.5 && !climbing;
    flags.sliding = sliding;
    flags.climbing = climbing;
    flags.rolling = rolling;
    flags.aiming = alive && aimFlag;
    flags.onGround = !!b.on;
    flags.hurt = action === 'hard' || limpLeft > 0;
    flags.canFire = alive && !b.spr && !climbing && !rolling;
    flags.weaponDown = !alive || !!b.spr || rolling || (climbing && climb.t / climb.dur < VAULT_WEAPON_BACK);
  }

  function update(dtIn, snap, opts) {
    const o = opts || NO_OPTS;
    const b = p.body;
    flags.jumped = false;
    flags.landed = false;
    flags.landSpeed = 0;
    flags.fell = 0;
    flags.slideStart = false;
    flags.climbStart = false;
    flags.hand = false;
    flags.rollStart = false;
    flags.hardLand = false;
    letGoFrame = false;
    lookDX = 0;
    lookDY = 0;
    if (!(dtIn > 0) || !world) return;
    const dt = dtIn < 0.1 ? dtIn : 0.1;
    clock += dt;

    if (!p.alive) {
      // The body goes on falling and comes to rest; nothing else happens to it.
      IDLE.yaw = p.yaw;
      stepBody(world, b, IDLE, dt);
      setFlags();
      return;
    }

    // ---- look: the true aim (camera.md section 6). The snapshot's deltas are radians, already scaled.
    lookDX = +snap.lookDX || 0;
    lookDY = +snap.lookDY || 0;
    p.yaw -= lookDX;
    p.pitch = clamp(p.pitch + lookDY, LOOK_DOWN_LIMIT, LOOK_UP_LIMIT);

    const frozen = !!o.frozen;
    const base = Math.max(typeof o.speedScale === 'number' ? o.speedScale : p.speedScale, 0);
    const moveX = frozen ? 0 : clamp(+snap.moveX || 0, -1, 1);
    const moveZ = frozen ? 0 : clamp(+snap.moveZ || 0, -1, 1);
    const crouchHeld = !frozen && !!snap.crouch;
    const crouchDown = !frozen && !!snap.crouchDown;
    const sprintHeld = !frozen && !!snap.sprint;
    const jumpDown = !frozen && !!snap.jump;
    const fireHeld = !frozen && !!snap.fire;
    const aimHeld = !frozen && !!snap.ads && o.canAim !== false;
    const leanKey = frozen ? 0 : (snap.leanR ? 1 : 0) - (snap.leanL ? 1 : 0);
    const aimRate = dt / Math.max(typeof o.aimTime === 'number' ? o.aimTime : AIM_TIME_DEFAULT, 0.02);

    if (vaultBuffer > 0) vaultBuffer -= dt;
    if (rollArm > 0) rollArm -= dt;
    if (aimCooldown > 0) aimCooldown -= dt;
    const sprintEdge = sprintHeld && !prevSprint;
    prevSprint = sprintHeld;

    // ---- a climb in progress: the body is moved here, stepBody waits
    if (action === 'climb') {
      const d = wrapPi(p.yaw - climb.yaw);
      p.yaw = climb.yaw + clamp(d, -CLIMB_LOOK_YAW, CLIMB_LOOK_YAW);
      p.pitch = clamp(p.pitch, CLIMB_LOOK_PITCH[0], CLIMB_LOOK_PITCH[1]);
      advanceClimb(dt, crouchDown);
      aimFlag = false;
      p.aim = Math.max(p.aim - aimRate, 0);
      springStep(leanSpring, 0, LEAN_FREQUENCY, LEAN_DAMPING, dt);
      p.lean = leanSpring.x = clamp(leanSpring.x, -LEAN_LIMIT, LEAN_LIMIT);
      leanRoom = measureLeanRoom();
      setFlags();
      return;
    }

    // ---- stance wishes (10.1, 10.2): the newest of sprint and crouch wins
    if (crouchDown && !b.on) rollArm = SAFE_ROLL_WINDOW;
    if (!crouchHeld || crouchDown) standOverride = false;
    if (sprintEdge && crouchHeld && moveZ > SPRINT_FORWARD_MIN) standOverride = true;
    let wantCrouch = crouchHeld && !standOverride;

    // ---- hard landing, limp, roll (10.9; camera.md 15)
    let actionScale = 1;
    let jumpAllowed = true;
    if (action === 'hard') {
      actionTime += dt;
      if (actionTime < HARD_LAND_DOWN) {
        actionScale = HARD_LAND_SPEED[0];
      } else {
        const U = clamp((actionTime - HARD_LAND_DOWN) / HARD_LAND_GET_UP, 0, 1);
        actionScale = lerp(HARD_LAND_SPEED[1], LIMP_SPEED_SCALE, U);
        if (U >= 1) action = '';
      }
      jumpAllowed = actionTime >= HARD_LAND_NO_JUMP;
    } else if (action === 'roll') {
      actionTime += dt;
      jumpAllowed = false;
      if (actionTime >= SAFE_ROLL_TIME) action = '';
    }
    const hurt = action === 'hard' || limpLeft > 0;
    if (action === '' && limpLeft > 0) limpLeft = Math.max(limpLeft - dt, 0);
    limpAlpha += ((hurt ? 1 : 0) - limpAlpha) * clamp(dt * (hurt ? LIMP_IN : LIMP_OUT), 0, 1);
    if (limpAlpha < 1e-4 && !hurt) limpAlpha = 0;
    const speed0 = Math.hypot(b.vx, b.vz);
    if (b.on && speed0 > 0.05) {
      const run = clamp((speed0 - CADENCE_SPEED[0]) / (CADENCE_SPEED[1] - CADENCE_SPEED[0]), 0, 1);
      stride = (stride + PI * lerp(CADENCE[0], CADENCE[1], run) * (b.cr > 0.5 ? CADENCE_CROUCH : 1) * lerp(1, CADENCE_LIMP, limpAlpha) * dt) % TAU;
    }
    if (action !== 'hard') actionScale = lerp(1, LIMP_SPEED_SCALE, limpAlpha) * (1 - LIMP_STRIDE_DIP * limpAlpha * Math.max(Math.sin(stride), 0));

    // ---- slide (10.3): crouch pressed while sprinting
    if (sliding) {
      slideTime += dt;
      if (slideTime >= SLIDE_TIME || !b.on || sprintEdge || jumpDown || (slideTime > SLIDE_STOP_GRACE && speed0 < SLIDE_STOP_SPEED)) {
        sliding = false;
        if (sprintHeld && moveZ > SPRINT_FORWARD_MIN && b.on) {
          standOverride = crouchHeld;       // the body stands and runs on at once
          wantCrouch = false;
          runOn = 0;
          runOnFrom = speed0;
        }
      }
    } else if (crouchDown && b.on && b.spr && action === '' && speed0 >= SLIDE_MIN_SPEED * SPEED_WALK * base) {
      sliding = true;
      slideTime = 0;
      slideYaw = p.yaw;
      runOn = -1;
      flags.slideStart = true;
    }

    // ---- aim and sprint (8.1, 10.1): aiming wins over sprinting; fire, crouch and a limp end a sprint
    aimFlag = aimHeld && action !== 'roll' && !(action === 'hard' && actionTime < HARD_LAND_DOWN);
    const wantSprint = sprintHeld && moveZ > SPRINT_FORWARD_MIN && !aimFlag && !fireHeld && !wantCrouch && !hurt && action === '' && !sliding;
    if (b.spr && !wantSprint) aimCooldown = SPRINT_TO_AIM;
    const aimTarget = aimFlag && aimCooldown <= 0 ? 1 : 0;
    // (toward the target and no further: with the sights fully up the value must hold at 1, not dip a step
    // and come back every other frame)
    p.aim = aimTarget > p.aim ? Math.min(p.aim + aimRate, aimTarget) : Math.max(p.aim - aimRate, aimTarget);

    // ---- lean (10.6; C:950-962): not while sprinting, sliding or in an action
    const leanTarget = (!b.spr && !wantSprint && action === '' && !sliding) ? leanKey : 0;
    springStep(leanSpring, leanTarget, LEAN_FREQUENCY, LEAN_DAMPING, dt);
    p.lean = leanSpring.x = clamp(leanSpring.x, -LEAN_LIMIT, LEAN_LIMIT);
    const leanScale = lerp(1, LEAN_MOVE_SPEED_SCALE, Math.min(Math.abs(p.lean), 1));

    // ---- the jump key (10.5, 10.8): a vault when there is an edge in front, else a jump. The press is
    // remembered for a moment, so a jump that comes within reach of an edge catches it.
    if (jumpDown) vaultBuffer = VAULT_KEY_BUFFER;
    if (vaultBuffer > 0 && action === '' && !sliding && b.cr < 0.5 && findVault(!b.on, vault)) {
      startClimb(vault);
      aimFlag = false;
      setFlags();
      return;
    }
    const jump = jumpDown && jumpAllowed;

    // ---- one step of the body
    let scale = base * leanScale * actionScale;
    cmd.mx = moveX;
    cmd.mz = moveZ;
    cmd.yaw = p.yaw;
    cmd.jump = jump;
    cmd.crouch = wantCrouch;
    cmd.sprint = wantSprint;
    cmd.ads = aimFlag;
    if (sliding) {
      // The direction is locked and steering is ignored; the speed follows the slide's curve.
      const u = clamp(slideTime / SLIDE_TIME, 0, 1);
      const v = lerp(SLIDE_SPEED[0], SLIDE_SPEED[1], Math.pow(u, SLIDE_CURVE)) * base;
      cmd.mx = 0;
      cmd.mz = 1;
      cmd.yaw = slideYaw;
      cmd.jump = false;
      cmd.crouch = true;
      cmd.sprint = false;
      cmd.ads = false;
      // move.js blends the walking and the crouched top speed while the body goes down
      scale = v / lerp(SPEED_WALK, SPEED_CROUCH, b.cr);
    } else if (action === 'roll') {
      // The movement keys are replaced by the roll's direction (A:1126-1139).
      const A = clamp(actionTime / SAFE_ROLL_TIME, 0, 1);
      cmd.mx = 0;
      cmd.mz = 1;
      cmd.yaw = rollYaw;
      cmd.jump = false;
      cmd.crouch = false;
      cmd.sprint = false;
      cmd.ads = false;
      scale = rollSpeed * (1 - SAFE_ROLL_SLOW * A) / SPEED_WALK;
    } else if (runOn >= 0) {
      // Out of a slide the run comes back slowly (A:680-698).
      runOn += dt;
      const full = SPEED_SPRINT * base;
      const top = runOnFrom + Math.max((full - runOnFrom) / SLIDE_RUN_ON_TIME, SLIDE_RUN_ON_MIN_ACCEL) * runOn;
      if (!wantSprint || runOn > SLIDE_RUN_ON_MAX || top >= full * SLIDE_RUN_ON_DONE || full <= 0) {
        runOn = -1;
      } else {
        // move.js gives a body that is still coming up the crouched top speed: ask for the wanted speed
        // whatever it stands on at this moment.
        scale = top / (b.cr < 0.25 ? SPEED_SPRINT : lerp(SPEED_WALK, SPEED_CROUCH, b.cr));
      }
    }
    cmd.scale = scale;
    const wasOn = b.on;
    stepBody(world, b, cmd, dt);

    if (wasOn && !b.on && b.vy > 1) flags.jumped = true;
    if (b.land > 0) {
      flags.landed = true;
      flags.landSpeed = b.land;
      flags.fell = b.fell;
      if (action === '') {
        if (rollArm > 0 && b.fell >= SAFE_ROLL_MIN_HEIGHT) startRoll();
        else if (b.fell >= HARD_FALL_HEIGHT) startHardLanding(b.fell);
      }
      rollArm = 0;
    }
    leanRoom = measureLeanRoom();
    setFlags();
  }

  function eye(out) {
    const b = p.body;
    const o = out || {};
    const sy = Math.sin(p.yaw);
    const cy = Math.cos(p.yaw);
    const L = clamp(p.lean, -1, 1);
    const a = Math.abs(L);
    const fwd = BODYCAM_MOUNT_FWD + a * LEAN_FORWARD * leanRoom;
    const right = L * LEAN_OFFSET * leanRoom;
    o.x = b.x - sy * fwd + cy * right;
    o.y = bodyEyeY(b) + BODYCAM_MOUNT_UP - a * LEAN_DROP;
    o.z = b.z - cy * fwd - sy * right;
    return o;
  }

  function report(out) {
    const b = p.body;
    const o = out || {};
    if (!o.p) o.p = [0, 0, 0];
    o.p[0] = b.x;
    o.p[1] = b.y;
    o.p[2] = b.z;
    o.yw = wrapPi(p.yaw);
    o.pt = p.pitch;
    o.f = (b.cr > 0.5 ? 1 : 0) | (b.spr ? 2 : 0) | (aimFlag ? 4 : 0) | (b.on ? 8 : 0)
      | (p.lean < -REPORT_LEAN ? 16 : 0) | (p.lean > REPORT_LEAN ? 32 : 0);
    return o;
  }

  function view(out) {
    const b = p.body;
    const s = out || {};
    const climbing = action === 'climb';
    s.eyeX = b.x;
    s.eyeY = bodyEyeY(b);
    s.eyeZ = b.z;
    s.yaw = p.yaw;
    s.pitch = p.pitch;
    s.vx = b.vx;
    s.vy = b.vy;
    s.vz = b.vz;
    s.onGround = !!b.on;
    s.crouch = b.cr;
    s.sprint = p.alive && !!b.spr;
    s.aim = p.aim;
    s.lean = p.lean;
    s.stepped = climbing ? 0 : b.stepped;
    s.land = climbing ? 0 : b.land;
    s.fell = climbing ? 0 : b.fell;
    s.lookDX = lookDX;
    s.lookDY = lookDY;
    s.alive = p.alive;
    s.time = clock;
    s.slide = sliding;
    s.action = action;
    s.actionTime = actionTime;
    s.actionAlpha = climbing ? clamp(climb.t / climb.dur, 0, 1) : action === 'roll' ? clamp(actionTime / SAFE_ROLL_TIME, 0, 1) : 0;
    s.severity = severity;
    s.limp = limpAlpha;
    s.caught = climbing && climb.caught;
    s.hand = flags.hand;
    s.letGo = letGoFrame || (climbing && climb.letGo >= 0);
    s.leanRoom = leanRoom;
    s.killYaw = killYaw;
    return s;
  }

  setFlags();
  return p;
}
