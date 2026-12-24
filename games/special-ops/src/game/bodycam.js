// bodycam.js: the camera rig. A port of the Unreal game's bodycam component (docs/spec/camera.md): the
// camera is a device strapped to the chest, not the player's eyes. The true aim turns with the mouse at
// once; the picture is made from it every frame: part of each turn is held back for a moment (the lead),
// the body's motion is added (step bob, heel strikes on a loose mount, breathing, hand drift, leaning into
// speed and turns), the camera is moved to the chest, and the lens stays at 120 degrees.
//
// Exports
//   createBodycam(settings) -> bodycam        settings: settings.js (get, onChange) or null. Reads 'fov'
//                                             (horizontal degrees at 16:9) and 'camMotion' (0..1, default 1).
//     bodycam.update(dt, s)                   once per frame, after the body moved. s:
//         eyeX, eyeY, eyeZ   the body's eye (feet + 1.55 standing .. + 0.97 crouched: bodyEyeY)
//         yaw, pitch         the true aim, radians, three.js style (yaw 0 looks toward -Z, pitch up is +)
//         vx, vy, vz         body velocity, m/s        onGround   boolean
//         crouch             0 standing .. 1 crouched (body.cr)      sprint   boolean      aim   0..1
//         lean               -1 left .. +1 right (the player's lean spring)
//         stepped            metres the feet were lifted over an edge this frame (body.stepped)
//         land, fell         on the landing frame: the speed it hit with, the height fallen; else 0
//         lookDX, lookDY     not needed (the rig works from how far the aim turned); time: not needed
//         alive              boolean
//       optional (player.view() fills them; all default to "nothing"):
//         slide (boolean), action ('hard' | 'roll' | 'climb' | ''), actionTime (s), actionAlpha (0..1),
//         severity (hard landing, 1..1.25), limp (0..1), caught (a climb caught out of a fall), hand (a hand
//         touched the edge this frame), leanRoom (0..1: share of the lean's side shift a wall leaves free),
//         letGo (the climb was let go of), killYaw (yaw from the body toward whoever killed it),
//         crouchGoal (0 | 1: where the stance is heading, when the caller knows better than body.cr shows)
//     bodycam.apply(camera)                   sets a three.js camera's position, quaternion and fov
//     bodycam.reset(s)                        after a spawn, a teleport or a cut: everything at rest at s
//     bodycam.zoom                            1; the caller's magnification (a scope), taken by apply
//     bodycam.fov                             vertical degrees (what three.js wants); fovH: across at 16:9
//     bodycam.roll                            radians, three.js sign (camera.rotation.z)
//     bodycam.offset                          { x, y, z }: camera minus the body's eye, world metres
//     bodycam.position, quaternion            { x, y, z }, { x, y, z, w }: the picture
//     bodycam.addKick(pitch, yaw)             a shot left the gun: knocks the mount (ShotCameraJolt) and plays
//                                             the game's shoot shake with these amplitudes, radians (pitch +
//                                             pushes up first, yaw + right). It does not move the aim: recoil
//                                             of the true aim is written to player.pitch / player.yaw and
//                                             reaches the picture like a mouse move.
//     bodycam.onLand(speed, fell)             a landing at speed m/s (update() does this itself from s.land
//                                             or from s.onGround; a call here replaces that one)
//     bodycam.onHit(fromYaw, amount)          took `amount` health of damage from the direction fromYaw (a yaw
//                                             pointing from the body toward the shooter; may be undefined)
//     bodycam.onStep(fn | nothing)            with a function: fn(kind, loudness) is called on every heel
//                                             strike, landing and take-off ('walk' | 'run' | 'crouch' |
//                                             'land' | 'scuff'), on the frame the camera feels it; returns
//                                             off(). With no argument: one heel strike now.
//     bodycam.shake(amount)                   a knock of the chest camera, about 0..2 (an explosion nearby)
//     bodycam.strength                        0..1, read and write (follows the 'camMotion' setting)
//     bodycam.rig                             live numbers for the first-person weapon and for tests: lead
//                                             (leadYaw, leadPitch: degrees the gun is ahead of the picture,
//                                             right and up +), aimBlend, sprintAlpha, crouchAlpha, moveAlpha,
//                                             runAlpha, stepPhase, breathPhase, exertion, shakePitch, shakeYaw
//                                             (degrees), viewRoll, turnRoll, stance (cm below standing),
//                                             stanceVel, aimRateYaw, aimRatePitch (deg/s), bodyYaw (radians),
//                                             localVelX/Y/Z (cm/s: forward, right, up), localAccX/Y (smoothed),
//                                             bobY, bobZ (cm), motPitch, motYaw, motRoll (deg), mountZ,
//                                             mountPitch, mountRoll, actionDrop (cm), rollTurn (deg)
//   BODYCAM_MOUNT_UP, BODYCAM_MOUNT_FWD       metres from the eye to the camera at rest (-0.11, 0.03)
//   bodycamRest(x, y, z, yaw, eyeHeight, out) -> out   { x, y, z, yaw, pitch, fovH }: the pose the camera
//                                             holds over a body standing still with its feet at (x, y, z)
//
// The state is kept in Unreal's units (centimetres, degrees, yaw to the right positive), exactly as the
// formulas of the spec; metres and three.js angles exist only at the two edges. No three.js import: the
// rig is maths, and apply() only writes to the camera it is given.
// strength 0 leaves a steady camera: the chest mount, the stance spring, step smoothing and the lean.

import { EYE_H, EYE_H_CROUCH } from '../sim/const.js';

const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;
const PI = Math.PI;
const TAU = Math.PI * 2;

// ---- camera.md 5.1: view (lead, roll, mount, field of view) ------------------------------------------------
const VIEW_DIRECTNESS = 0.72;              // H:428   share of a turn the picture makes at once
const AIM_VIEW_DIRECTNESS = 0.84;          // H:431
const SPRINT_VIEW_DIRECTNESS = 0.62;       // H:434
const LEAD_RETURN_FREQUENCY = 10;          // H:438   rad/s
const AIM_LEAD_RETURN_FREQUENCY = 13;      // H:441
const LEAD_DAMPING = 1;                    // H:445
const MAX_LEAD = [8, 5.5];                 // H:449   degrees: yaw, pitch
const AIM_MAX_LEAD = [3, 2.2];             // H:452
const TURN_ROLL = 0.014;                   // H:460   deg per deg/s
const MAX_TURN_ROLL = 4.5;                 // H:463
const CHEST_MOUNT = [3, 0, -11];           // H:467   cm: forward, right, up
const FIELD_OF_VIEW = 120;                 // H:475   horizontal at 16:9
const AIM_ZOOM = 1;                        // H:479, I:55   no zoom when aiming
const FOV_ASPECT = 16 / 9;                 // section 13.1: the vertical angle is the one that is kept
const DEATH_FALL_TIME = 1.0;               // H:1135
const DEATH_TIP = [0.05, 0.95];            // T:126-160  the share of the fall over which the camera tips
const DEATH_KNOCK = [0.88, 40, 0.15];      // T:126-160  from this share on; degrees; cm of lift per degree
const VIEW_CUT_DEG = 60;                   // C:1537-1585  a turn this big in one frame is a cut, not a turn
const AIM_RATE_FOLLOW = 16;                // C:1537-1585  smoothing of the turn rate, per second
const TURN_ROLL_SPRING = [8, 0.9];         // C:1587
const TURN_ROLL_AIM_SCALE = 0.35;          // C:1587
const VIEW_PITCH_LIMIT = 89.5;             // C:1630
const LEAD_RATE_MAX = 4;                   // C:1537-1585  times the knee
const LEAD_LIMIT_DAMP = 0.5;               // C:1537-1585  the lead's speed is halved at its limit

// ---- camera.md 5.2: body motion ----------------------------------------------------------------------------
const MOTION_SCALE = 0.75;                 // H:1451, I:163
const WALK_SPEED_REF = 280;                // H:1455  cm/s
const RUN_SPEED_REF = 575;                 // H:1458
const CADENCE = [1.9, 2.9];                // H:1462  steps per second: walk, run
const BOB_VERTICAL = [1.6, 2.2];           // H:1466  cm
const BOB_LATERAL = [1.0, 1.3];            // H:1470  cm
const BOB_PITCH = [0.9, 1.3];              // H:1474  deg
const BOB_ROLL = [1.3, 1.9];               // H:1478
const BOB_YAW = [0.6, 0.9];                // H:1482
const HEEL_STRIKE_DROP = 16;               // H:1486  cm/s
const HEEL_STRIKE_PITCH = 12;              // H:1489  deg/s
const HEEL_STRIKE_ROLL = 10;               // H:1492
const MOUNT_FREQUENCY = 26;                // H:1496  rad/s
const MOUNT_DAMPING = 0.36;                // H:1499
const ACCEL_PITCH = 0.0014;                // H:1503  deg per cm/s2
const ACCEL_ROLL = 0.0010;                 // H:1506
const MAX_ACCEL_LEAN = 3.5;                // H:1509
const STRAFE_ROLL = 0.011;                 // H:1513 (0.008; ours: a little more tilt into a strafe)  deg per cm/s
const STRAFE_ROLL_MAX = 4.5;               // C:1360-1387 (3.5)
const SPRINT_PITCH = -3;                   // H:1517
const BREATH_RATE = [0.22, 0.6];           // H:1521  breaths per second: calm, out of breath
const BREATH_HEIGHT = [0.25, 0.9];         // H:1524  cm
const BREATH_PITCH = [0.15, 0.6];          // H:1527  deg
const EXERTION_GAIN = 0.12;                // H:1531  per second
const EXERTION_RECOVERY = 0.06;            // H:1534
const HANDHELD_ANGLE = 0.24;               // H:1538  deg
const HANDHELD_OFFSET = 0.12;              // H:1541  cm
const HANDHELD_FREQUENCY = 0.5;            // H:1544
const MICRO_JITTER = 0.03;                 // H:1548  deg
const LANDING_DROP = 7;                    // H:1552  a velocity kick of value * K * 14 (section 7.3)
const LANDING_PITCH = 4.5;                 // H:1555
const LANDING_SPEED_REF = 900;             // C:1309-1338  cm/s
const AIM_MOTION_SCALE = 0.6;              // H:1559
const CROUCH_MOTION_SCALE = 0.65;          // H:1562
const ACCEL_CUT = 6000;                    // C:1249-1252  cm/s2: more is a teleport
const LEAN_SPRING = [9, 0.85];             // C:1340-1348  the torso leaning into speeding up and slowing down
const TAKEOFF_SPEED = 150;                 // C:1309-1338  cm/s upward that counts as a jump leaving the ground
const TAKEOFF_PITCH = 10;                  // C:1309-1338
const TAKEOFF_LIFT = 12;                   // C:1309-1338
const SHOT_CAMERA_JOLT = 0.35;             // H:696
const JOLT_DROP = 40;                      // C:652-658  cm/s per unit of jolt
const JOLT_PITCH = 35;                     // C:652-658  deg/s
const JOLT_ROLL = 30;                      // C:652-658
const JOLT_MAX = 3;                        // C:652-658
const ACCEL_SMOOTH = 14;                   // C:1244-1252  per second: the smoothed acceleration the weapon reads
const MOVE_SPEED_MIN = 10;                 // C:1232-1406 (section 7.2)  cm/s: faster than this the body counts as moving
const MOVE_ALPHA_SPEED = 7;                // section 7.2  FInterpTo speeds of the four blends
const RUN_ALPHA_SPEED = 5;                 // section 7.2
const SPRINT_ALPHA_SPEED = 5;              // section 7.2
const SPRINT_SPEED_SHARE = 0.6;            // section 7.2  of WalkSpeedRef: slower is no sprint to the camera
const CROUCH_ALPHA_SPEED = 6;              // section 7.2
const SLIDE_SPEED_SHARE = 0.9;             // C:1261  crouched and faster than this share of RunSpeedRef: a slide
const STEP_SPEED_MIN = 5;                  // C:1267-1291  cm/s: slower than this there are no steps
const LIMP_PACE = [0.8, 0.5, -0.25];       // C:1267-1291  cadence when limping, and the long and the short step
const CROUCH_CADENCE = 0.8;                // C:1267-1291
const HEEL_STRIKE_GAIN = [0.6, 1.5];       // C:1267-1291  walk, run
const HEEL_STRIKE_SPEED_MIN = 0.3;         // C:1267-1291  least share of the walking speed a strike counts for
const LANDING_K_MAX = 1.6;                 // C:1309-1338
const LANDING_KICK = 14;                   // C:1309-1338
const LANDING_ROLL_KICK = 24;              // C:1309-1338  deg/s either way
const AIM_STILL_SCALE = 0.6;               // C:1362-1364  breath and hand drift angle while aiming
const HAND_MOVE_GAIN = [0.5, 0.6];         // C:1360-1387  more drift while moving: offset, angle
const HAND_ROLL_SHARE = 0.8;               // C:1360-1387
const JITTER = [7.3, 11, 6.1, 23];         // C:1360-1387  frequency and offset of the pitch and the yaw jitter
const LIMP_IDLE_ROLL = 1.5;                // C:1388-1396
const LIMP_STEP_PITCH = 1.6;               // C:1388-1396
const SLIDE_RUMBLE = [0.3, 7, 0.45, 6, 0.35, 8];   // C:1397-1403  pitch, roll, height: size and frequency

// ---- camera.md 7.5: the legs ---------------------------------------------------------------------------------
const BODY_FOLLOW_SPEED = 12;              // H:1420
const FREE_LOOK_ANGLE = 50;                // H:1390  degrees the aim may leave the legs while standing
const TURN_STEP_SPEED = 300;               // H:1394  deg/s
const TURN_STEP_EVERY = 32;                // C:1108-1228  degrees per shuffle step
const TURN_STEP_STRIKE = 0.3;              // C:1108-1228
const TURN_STEP_REF = [25, 0.25];          // C:1108-1228  full step speed from this many degrees off; least share
const BODY_MOVING_SPEED = 30;              // C:1108-1228  cm/s
const TURN_STEP_DONE = 1;                  // C:1108-1228  degrees

// ---- camera.md 5.3: lean and stance ----------------------------------------------------------------------------
const LEAN_ANGLE = 17;                     // H:715   deg
const LEAN_OFFSET = 70;                    // H:719   cm
const LEAN_DROP = 8;                       // H:723
const LEAN_FORWARD = 6;                    // H:727
const LEAN_LIMIT = 1.15;                   // C:950-962
const STANCE_DOWN = [6, 0.78];             // H:748, H:751, I:73-74   rad/s, damping
const STANCE_UP = [5.5, 0.92];             // H:755, H:758, I:75-76
const SLIDE_DOWN = [24, 0.86];             // H:762, H:765 (14, 0.8; ours: a slide drops the camera quicker)
const SLIDE_UP = [11, 0.9];                // H:769, H:772 (9)
const SLIDE_DROP = 22;                     // ours: cm a slide takes the camera below the crouch
const SLIDE_TILT = [-4.5, 2.2, 9];         // ours: deg of roll and of pitch up while sliding, and how fast it comes
const SLIDE_RECENT = 0.6;                  // A:660-688   seconds after a slide that standing up is the quick one
const STANCE_PITCH_PER_SPEED = 0.007;      // H:776   deg per cm/s
const STANCE_PITCH_MAX = 3;                // H:779
const STAND_EYE_HEIGHT = EYE_H * 100;      // section 4: 155 cm (FPC:566, FPC:297)
const STANCE_CROUCH_DROP = (EYE_H - EYE_H_CROUCH) * 100;   // section 4: 58 cm (H:785-787, H:795)
const FLOOR_CLEARANCE = 12;                // C:1717-1721   the camera never comes nearer the floor

// ---- camera.md 11.1: the aim blend ----------------------------------------------------------------------------
const AIM_TIME = 0.2;                      // H:565 (0.5; ours: quicker in and out)
const AIM_LOWER_TIME = 0.15;               // H:569 (0.4)
const SWAY_RATE_KNEE = [45, 140];          // H:626   deg/s: hip, aiming (the lead uses the same curve)
const SWAY_RATE_POWER = [1.25, 2.2];       // H:630

// ---- camera.md 5.5 and 15: falls ----------------------------------------------------------------------------------
const HARD_LAND_DROP = 52;                 // H:797   cm
const HARD_LAND_HOLD = 0.35;               // H:801
const HARD_LAND_GET_UP = 1.1;              // H:804
const HARD_LAND_NOD = 14;                  // H:808   deg
const HARD_LAND_JOLT = 1.6;                // A:850
const HARD_LAND_DROP_KICK = 260;           // A:837-856  cm/s
const HARD_LAND_ROLL_KICK = 34;            // A:837-856  deg/s
const HARD_LAND_EXERTION = 0.8;            // A:837-856
const HARD_LAND_DOWN = 0.2;                // A:989-1027  seconds going down, before the hold
const HARD_LAND_SPRING = [18, 0.6, 13, 0.85];      // A:989-1027  the drop spring going down, and getting up
const HARD_LAND_LOW_MAX = 1.3;             // A:989-1027
const HARD_LAND_ROLL = 3.5;                // A:989-1027  deg
const HARD_LAND_FORWARD = 7;               // A:989-1027  cm
const SEVERITY_MAX = 1.25;                 // A:837-856
const LIMP_STEP = [5, 4];                  // H:819   cm dip, deg tip
const SAFE_ROLL_TIME = 0.68;               // H:835, I:93
const SAFE_ROLL_DROP = 78;                 // H:841   cm
const SAFE_ROLL_JOLT = 0.7;                // A:874
const SAFE_ROLL_EXERTION = 0.5;            // A:858-888
const SAFE_ROLL_EASE = 1.7;                // A:1028-1053  InterpEaseInOut exponent of the turn
const SAFE_ROLL_DROP_SHAPE = [1.12, 0.6];  // A:1028-1053
const SAFE_ROLL_SPRING = [22, 0.85];       // A:1028-1053
const SAFE_ROLL_SWAY = 7;                  // A:1028-1053  deg
const LIMP_EXERTION = 0.55;                // A:1083
const CLIMB_CATCH_JOLT = 1.4;              // A:1629
const CLIMB_CATCH_ROLL = 22;               // A:1630-1631  deg/s, times MotionScale
const CLIMB_CATCH_EXERTION = 0.6;          // A:1630-1631
const CLIMB_LET_GO_JOLT = 0.45;            // A:1710
const ACTION_DROP_REST = [7, 0.9];         // A:36-38 the drop spring with no action
const ACTION_FAST = 26;                    // A:1101-1123 (14; ours: keeps up with the quicker vault)  per second
// The climb's own camera curves are keyed in a part of the source the spec leaves out (section 15, last
// paragraph). These three are ours: the chest tips toward the edge while the arms pull, and each hand
// that lands on the edge knocks the mount a little.
const CLIMB_TIP = -9;                      // deg
const CLIMB_SWAY = 2.5;                    // deg
const CLIMB_HAND_JOLT = 0.3;

// ---- camera.md 14: the game's own shakes (old sine shake: amp * sin(phase + freq * t), straight fades) ----------
const SHAKE_FADE_IN = 0.1;                 // engine default
const SHAKE_FADE_OUT = 0.2;                // engine default
const SHOOT_SHAKE = { time: 0.25, fadeIn: SHAKE_FADE_IN, fadeOut: SHAKE_FADE_OUT, freq: 5 };        // BP_CS_Shoot
const HURT_SHAKE = { time: 0.4, fadeIn: 0.2, fadeOut: SHAKE_FADE_OUT, freq: 3 };                    // BP_CS_Hurt
const HURT_SHAKE_PER_DAMAGE = 0.5;         // FPC:5502-5512  degrees per health point ...
const HURT_SHAKE_MAX = 10;                 // ... up to this (the kit's 25 threw the aim off the screen)
const HURT_SHAKE_GAIN = 0.3;               // the kit's size felt far too strong in play (6 Dec 2026): about a third
const HURT_JOLT_PER_DAMAGE = 1 / 130;      // ours: the mount is knocked too (H:217-219 names hits as a use)
const HURT_JOLT_MAX = 0.45;
const SLIDE_SHAKE = { time: 0.5, fadeIn: 0.2, fadeOut: 0.3, freq: 15, locFreq: [5, 5, 10], loc: [1, 1, 2] };   // BP_CS_Slide
const SHAKES_MAX = 8;

// ---- ours ------------------------------------------------------------------------------------------------------
// Unreal pops the capsule up a step and the camera with it. Here the body reports the lift and the camera
// gives it back over a moment (move.js: body.stepped).
const STEP_SMOOTH = [16, 1];               // rad/s, damping
const STEP_SMOOTH_MAX = 60;                // cm: a bigger lift is a teleport and is not smoothed
// After reset() the drift and the breath fade in, so the first picture is exactly the rest pose (the
// drop-in hands the view over there).
const SETTLE_TIME = 1.0;
const KILL_LOOK_PITCH = 6;                 // deg: from the floor up to a standing killer's chest, about 10 m off
const KILL_TURN_SPEED = 5;                 // FPC:6965-7000  RInterpTo speed
const FALLEN_ROLL = [100, 90];             // FPC:5528-5551, FPC:5588-5608  at once, and where it settles
const LAND_REPEAT_GUARD = 0.1;             // seconds: onLand() and the automatic landing are one landing

export const BODYCAM_MOUNT_UP = CHEST_MOUNT[2] / 100;
export const BODYCAM_MOUNT_FWD = CHEST_MOUNT[0] / 100;

// ---- maths (camera.md section 3, exact) ----------------------------------------------------------------------
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const lerp2 = (r, t) => r[0] + (r[1] - r[0]) * t;

// M:12-26. Damped spring toward target, sub-stepped at 240 Hz (1 to 30 steps).
function springStep(s, target, omega, zeta, dt) {
  if (dt <= 0) return;
  const steps = Math.min(Math.max(Math.ceil(dt * 240 - 1e-9), 1), 30);
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    const a = -omega * omega * (s.x - target) - 2 * zeta * omega * s.v;
    s.v += a * h;
    s.x += s.v * h;
  }
}

function fInterpTo(cur, target, dt, speed) {
  if (speed <= 0) return target;
  const dist = target - cur;
  if (dist * dist < 1e-8) return target;
  return cur + dist * clamp(dt * speed, 0, 1);
}

function fInterpConstantTo(cur, target, dt, speed) {
  const dist = target - cur;
  if (dist * dist < 1e-8) return target;
  const step = speed * dt;
  return cur + clamp(dist, -step, step);
}

function smoothStep(a, b, x) {
  if (x < a) return 0;
  if (x >= b) return 1;
  const t = (x - a) / (b - a);
  return t * t * (3 - 2 * t);
}

function normalizeAxis(a) {
  a %= 360;
  if (a > 180) a -= 360;
  else if (a <= -180) a += 360;
  return a;
}

function easeInOut(a, e) {
  return a < 0.5 ? 0.5 * Math.pow(2 * a, e) : 1 - 0.5 * Math.pow(2 - 2 * a, e);
}

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// FMath::PerlinNoise1D. The table is a fixed shuffle of 0..255; which shuffle only changes the path.
const PERM = (() => {
  const p = new Uint8Array(512);
  const rnd = mulberry(1470);
  for (let i = 0; i < 256; i++) p[i] = i;
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    const t = p[i];
    p[i] = p[j];
    p[j] = t;
  }
  for (let i = 0; i < 256; i++) p[256 + i] = p[i];
  return p;
})();
const GRAD1 = [-8, -7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8].map((g) => g / 8);

function perlin1(x) {
  const xf = Math.floor(x);
  const xi = xf & 255;
  x -= xf;
  const a = GRAD1[PERM[xi] & 15] * x;
  const b = GRAD1[PERM[xi + 1] & 15] * (x - 1);
  const u = x * x * x * (x * (x * 6 - 15) + 10);
  return 2 * (a + (b - a) * u);
}

// A Unreal rotation (pitch up, yaw to the right, roll right side down; degrees) as a three.js
// quaternion: Euler order YXZ with x = pitch, y = -yaw, z = -roll.
function quatFromRot(pitch, yaw, roll, out) {
  const x = pitch * D2R * 0.5;
  const y = -yaw * D2R * 0.5;
  const z = -roll * D2R * 0.5;
  const c1 = Math.cos(x);
  const c2 = Math.cos(y);
  const c3 = Math.cos(z);
  const s1 = Math.sin(x);
  const s2 = Math.sin(y);
  const s3 = Math.sin(z);
  out.x = s1 * c2 * c3 + c1 * s2 * s3;
  out.y = c1 * s2 * c3 - s1 * c2 * s3;
  out.z = c1 * c2 * s3 - s1 * s2 * c3;
  out.w = c1 * c2 * c3 + s1 * s2 * s3;
  return out;
}

// And back: fills out.pitch, out.yaw, out.roll (degrees, Unreal signs).
function rotFromQuat(q, out) {
  const m13 = 2 * (q.x * q.z + q.w * q.y);
  const m23 = 2 * (q.y * q.z - q.w * q.x);
  const m33 = 1 - 2 * (q.x * q.x + q.y * q.y);
  const ex = Math.asin(-clamp(m23, -1, 1));
  let ey;
  let ez;
  if (Math.abs(m23) < 0.9999999) {
    ey = Math.atan2(m13, m33);
    ez = Math.atan2(2 * (q.x * q.y + q.w * q.z), 1 - 2 * (q.x * q.x + q.z * q.z));
  } else {
    ey = Math.atan2(-2 * (q.x * q.z - q.w * q.y), 1 - 2 * (q.y * q.y + q.z * q.z));
    ez = 0;
  }
  out.pitch = ex * R2D;
  out.yaw = -ey * R2D;
  out.roll = -ez * R2D;
  return out;
}

function quatSlerp(a, b, t, out) {
  let bx = b.x;
  let by = b.y;
  let bz = b.z;
  let bw = b.w;
  let cos = a.x * bx + a.y * by + a.z * bz + a.w * bw;
  if (cos < 0) {
    cos = -cos;
    bx = -bx;
    by = -by;
    bz = -bz;
    bw = -bw;
  }
  let ka = 1 - t;
  let kb = t;
  if (cos < 0.9995) {
    const ang = Math.acos(cos);
    const sin = Math.sin(ang);
    ka = Math.sin((1 - t) * ang) / sin;
    kb = Math.sin(t * ang) / sin;
  }
  const x = a.x * ka + bx * kb;
  const y = a.y * ka + by * kb;
  const z = a.z * ka + bz * kb;
  const w = a.w * ka + bw * kb;
  const len = Math.sqrt(x * x + y * y + z * z + w * w) || 1;
  out.x = x / len;
  out.y = y / len;
  out.z = z / len;
  out.w = w / len;
  return out;
}

// q = q * (a turn of deg about the camera's own sideways axis)
function quatPitchLocal(q, deg) {
  const h = deg * D2R * 0.5;
  const sx = Math.sin(h);
  const cw = Math.cos(h);
  const x = q.w * sx + q.x * cw;
  const y = q.y * cw + q.z * sx;
  const z = q.z * cw - q.y * sx;
  const w = q.w * cw - q.x * sx;
  q.x = x;
  q.y = y;
  q.z = z;
  q.w = w;
}

function verticalFov(horizontal) {
  return 2 * Math.atan(Math.tan(horizontal * D2R * 0.5) / FOV_ASPECT) * R2D;
}

function readSetting(settings, key, def) {
  if (!settings || typeof settings.get !== 'function') return def;
  const v = settings.get(key);
  return typeof v === 'number' && v === v ? v : def;
}

export function bodycamRest(x, y, z, yaw, eyeHeight, out) {
  const o = out || {};
  const eye = typeof eyeHeight === 'number' ? eyeHeight : EYE_H;
  o.x = x - Math.sin(yaw) * BODYCAM_MOUNT_FWD;
  o.y = y + eye + BODYCAM_MOUNT_UP;
  o.z = z - Math.cos(yaw) * BODYCAM_MOUNT_FWD;
  o.yaw = yaw;
  o.pitch = 0;
  o.fovH = FIELD_OF_VIEW;
  return o;
}

export function createBodycam(settings) {
  let strength = clamp(readSetting(settings, 'camMotion', 1), 0, 1);
  let baseFov = clamp(readSetting(settings, 'fov', FIELD_OF_VIEW), 5, 170);
  if (settings && typeof settings.onChange === 'function') {
    settings.onChange((key, value) => {
      if (key === 'camMotion' && typeof value === 'number') strength = clamp(value, 0, 1);
      else if (key === 'fov' && typeof value === 'number') baseFov = clamp(value, 5, 170);
    });
  }

  const rand = mulberry(20261205);
  const spring = () => ({ x: 0, v: 0 });

  // body motion
  let stepPhase = 0;
  let footIndex = 0;
  let moveAlpha = 0;
  let runAlpha = 0;
  let sprintAlpha = 0;
  let crouchAlpha = 0;
  let exertion = 0;
  let breathPhase = 0;
  let noiseTime = 0;
  let lastVX = 0;
  let lastVY = 0;
  let lastVZ = 0;
  let accFwd = 0;
  let accRight = 0;
  let wasFalling = false;
  let fallSpeed = 0;
  const mountZ = spring();
  const mountPitch = spring();
  const mountRoll = spring();
  const leanPitch = spring();
  const leanRoll = spring();
  // legs
  let bodyYaw = 0;
  let turningOnSpot = false;
  let turnStepAccum = 0;
  // view
  let inited = false;
  let aimYawPrev = 0;
  let aimPitchPrev = 0;
  let leadX = 0;
  let leadY = 0;
  let leadVX = 0;
  let leadVY = 0;
  let aimRateX = 0;
  let aimRateY = 0;
  const turnRoll = spring();
  let aimProgress = 0;
  let aimBlend = 0;
  // stance
  const stance = spring();
  let stanceTargetPrev = 0;
  let stanceGoingDown = false;
  let stanceUpFromSlide = false;
  let slideRecent = 0;
  let slideTilt = 0;
  let wasSliding = false;
  let lastCrouch = 0;
  const stepLift = spring();
  // actions
  const dropSpring = spring();
  let actionRotP = 0;
  let actionRotR = 0;
  let actionOffX = 0;
  let lastAction = '';
  // shakes
  const shakes = [];
  for (let i = 0; i < SHAKES_MAX; i++) {
    shakes.push({ on: false, def: null, t: 0, ampP: 0, ampY: 0, phP: 0, phY: 0, ph0: 0, ph1: 0, ph2: 0, loc: 0, single: '' });
  }
  // death
  let hasAlive = false;
  let deathSeconds = -1;
  const aliveLoc = { x: 0, y: 0, z: 0 };
  const aliveQuat = { x: 0, y: 0, z: 0, w: 1 };
  const fallen = { pitch: 0, yaw: 0, roll: 0 };
  const fallenQuat = { x: 0, y: 0, z: 0, w: 1 };
  const rotTmp = { pitch: 0, yaw: 0, roll: 0 };
  // misc
  let sinceReset = 0;
  let sinceLand = 1;
  let pendingLand = -1;
  const stepListeners = [];

  const rig = {
    leadYaw: 0, leadPitch: 0, aimBlend: 0, aimProgress: 0, sprintAlpha: 0, crouchAlpha: 0, moveAlpha: 0, runAlpha: 0,
    stepPhase: 0, breathPhase: 0, exertion: 0, shakePitch: 0, shakeYaw: 0, viewRoll: 0, turnRoll: 0, stance: 0,
    stanceVel: 0, aimRateYaw: 0, aimRatePitch: 0, bodyYaw: 0, localVelX: 0, localVelY: 0, localVelZ: 0,
    localAccX: 0, localAccY: 0, bobY: 0, bobZ: 0, motPitch: 0, motYaw: 0, motRoll: 0, mountZ: 0, mountPitch: 0,
    mountRoll: 0, actionDrop: 0, rollTurn: 0, stepLift: 0, landK: 0, sliding: false,
  };

  const cam = {
    update,
    apply,
    reset,
    fov: verticalFov(baseFov),
    fovH: baseFov,
    roll: 0,
    offset: { x: 0, y: BODYCAM_MOUNT_UP, z: 0 },
    position: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    addKick,
    onLand,
    onHit,
    onStep,
    shake,
    rig,
    get strength() { return strength; },
    set strength(v) { strength = clamp(+v || 0, 0, 1); },
  };

  function noise(seed, frequency) {
    const t = noiseTime * frequency;
    return perlin1(t + seed * 17.31) * 1.6 + perlin1(t * 2.7 + seed * 5.17) * 0.4;
  }

  function footstep(kind, loudness) {
    for (let i = 0; i < stepListeners.length; i++) stepListeners[i](kind, loudness);
  }

  // C:652-658. A knock of the chest camera.
  function jolt(intensity) {
    const I = clamp(intensity, 0, JOLT_MAX) * strength;
    if (I <= 0) return;
    mountZ.v -= JOLT_DROP * I;
    mountPitch.v -= JOLT_PITCH * I * (rand() * 0.6 + 0.7);
    mountRoll.v += JOLT_ROLL * I * (rand() - 0.5) * 2;
  }

  function heelStrike(I) {
    mountZ.v -= HEEL_STRIKE_DROP * I;
    mountPitch.v -= HEEL_STRIKE_PITCH * I;
    mountRoll.v += (footIndex ? 1 : -1) * HEEL_STRIKE_ROLL * I;
  }

  function landing(speedCm) {
    const K = clamp(speedCm / LANDING_SPEED_REF, 0, LANDING_K_MAX) * MOTION_SCALE * strength;
    mountZ.v -= LANDING_DROP * K * LANDING_KICK;
    mountPitch.v -= LANDING_PITCH * K * LANDING_KICK;
    mountRoll.v += (rand() - 0.5) * LANDING_ROLL_KICK * K;
    rig.landK = K;
    sinceLand = 0;
    footstep('land', clamp(speedCm / LANDING_SPEED_REF, 0.4, 1.3));
  }

  function startShake(def, ampP, ampY, phP, phY, single) {
    let slot = null;
    for (let i = 0; i < SHAKES_MAX; i++) {
      const sh = shakes[i];
      if (single && sh.on && sh.single === single) { slot = sh; break; }
      if (!slot && !sh.on) slot = sh;
    }
    if (!slot) {
      slot = shakes[0];
      for (let i = 1; i < SHAKES_MAX; i++) if (shakes[i].t > slot.t) slot = shakes[i];
    }
    slot.on = true;
    slot.def = def;
    slot.t = 0;
    slot.ampP = ampP;
    slot.ampY = ampY;
    slot.phP = phP;
    slot.phY = phY;
    slot.ph0 = rand() * TAU;
    slot.ph1 = rand() * TAU;
    slot.ph2 = rand() * TAU;
    slot.loc = def.loc ? 1 : 0;
    slot.single = single || '';
  }

  function addKick(pitch, yaw) {
    jolt(SHOT_CAMERA_JOLT);
    const p = (+pitch || 0) * R2D;
    const y = (+yaw || 0) * R2D;
    if (p === 0 && y === 0) return;
    // The kit starts each axis at a random phase. A kick has a direction, so the push starts that way.
    startShake(SHOOT_SHAKE, Math.abs(p), Math.abs(y), p >= 0 ? PI / 2 : -PI / 2, y > 0 ? PI / 2 : y < 0 ? -PI / 2 : rand() * TAU, '');
  }

  function onLand(speed) {
    pendingLand = Math.max(+speed || 0, 0) * 100;
  }

  function onHit(fromYaw, amount) {
    const damage = Math.max(+amount || 0, 0);
    if (damage <= 0) return;
    const scale = clamp(damage * HURT_SHAKE_PER_DAMAGE, 0, HURT_SHAKE_MAX) * HURT_SHAKE_GAIN;
    startShake(HURT_SHAKE, scale, scale, rand() * TAU, rand() * TAU, 'hurt');
    const I = clamp(damage * HURT_JOLT_PER_DAMAGE, 0, HURT_JOLT_MAX);
    jolt(I);
    if (typeof fromYaw === 'number' && fromYaw === fromYaw) {
      // The chest is knocked away from the shot: a hit from the right rolls the right side up.
      const side = Math.sin((-fromYaw * R2D - aimYawPrev) * D2R);
      mountRoll.v -= JOLT_ROLL * I * side * strength;
    }
  }

  function onStep(fn) {
    if (typeof fn === 'function') {
      stepListeners.push(fn);
      return () => {
        const i = stepListeners.indexOf(fn);
        if (i >= 0) stepListeners.splice(i, 1);
      };
    }
    footIndex ^= 1;
    heelStrike(MOTION_SCALE * strength);
    return null;
  }

  function shake(amount) {
    jolt(+amount || 0);
  }

  function zero(s) {
    s.x = 0;
    s.v = 0;
  }

  function stanceGoal(s, crouch) {
    if (typeof s.crouchGoal === 'number') return clamp(s.crouchGoal, 0, 1);
    if (s.action === 'climb') return crouch;
    // body.cr crosses in a fifth of a second; the spring is aimed at where it is going, as the source's
    // target jumps at the key press.
    if (crouch > lastCrouch + 1e-5) return 1;
    if (crouch < lastCrouch - 1e-5) return 0;
    return crouch >= 0.5 ? 1 : 0;
  }

  function reset(s) {
    const crouch = clamp(+s.crouch || 0, 0, 1);
    stepPhase = 0;
    footIndex = 0;
    moveAlpha = 0;
    runAlpha = 0;
    sprintAlpha = 0;
    crouchAlpha = crouch >= 0.5 ? 1 : 0;
    exertion = 0;
    breathPhase = 0;
    noiseTime = 0;
    lastVX = (+s.vx || 0) * 100;
    lastVY = (+s.vy || 0) * 100;
    lastVZ = (+s.vz || 0) * 100;
    accFwd = 0;
    accRight = 0;
    wasFalling = s.onGround === false;
    fallSpeed = 0;
    zero(mountZ);
    zero(mountPitch);
    zero(mountRoll);
    zero(leanPitch);
    zero(leanRoll);
    aimYawPrev = normalizeAxis(-(+s.yaw || 0) * R2D);
    aimPitchPrev = (+s.pitch || 0) * R2D;
    bodyYaw = aimYawPrev;
    turningOnSpot = false;
    turnStepAccum = 0;
    leadX = 0;
    leadY = 0;
    leadVX = 0;
    leadVY = 0;
    aimRateX = 0;
    aimRateY = 0;
    zero(turnRoll);
    aimProgress = clamp(+s.aim || 0, 0, 1);
    aimBlend = smoothStep(0, 1, aimProgress);
    lastCrouch = crouch;
    stance.x = STANCE_CROUCH_DROP * (crouch >= 0.5 ? 1 : 0);
    stance.v = 0;
    stanceTargetPrev = stance.x;
    stanceGoingDown = false;
    stanceUpFromSlide = false;
    slideRecent = 0;
    slideTilt = 0;
    wasSliding = !!s.slide;
    rig.sliding = wasSliding;
    zero(stepLift);
    zero(dropSpring);
    actionRotP = 0;
    actionRotR = 0;
    actionOffX = 0;
    lastAction = s.action || '';
    for (let i = 0; i < SHAKES_MAX; i++) shakes[i].on = false;
    hasAlive = false;
    deathSeconds = -1;
    sinceReset = 0;
    sinceLand = 1;
    pendingLand = -1;
    inited = true;
    update(0, s);
  }

  function update(dtIn, s) {
    if (!inited) {
      reset(s);
      return;
    }
    const dt = dtIn > 0 ? (dtIn < 0.1 ? dtIn : 0.1) : 0;       // C:692, C:1535
    const k = strength;
    const motion = MOTION_SCALE * k;
    const dead = s.alive === false;
    const action = s.action || '';
    const climbing = action === 'climb';
    const grounded = !!s.onGround && !climbing;
    const falling = !s.onGround && !climbing;
    const crouchNow = clamp(+s.crouch || 0, 0, 1);
    const crouched = crouchNow > 0.5 && !climbing;
    const sprinting = !!s.sprint;
    const sliding = !!s.slide;
    const kitAim = clamp(+s.aim || 0, 0, 1);
    const limpAlpha = clamp(+s.limp || 0, 0, 1);
    sinceReset += dt;
    sinceLand += dt;
    rig.landK = 0;
    const settle = smoothStep(0, 1, sinceReset / SETTLE_TIME);

    const yawRad = +s.yaw || 0;
    const sinY = Math.sin(yawRad);
    const cosY = Math.cos(yawRad);
    const fwdX = -sinY;
    const fwdZ = -cosY;
    const rightX = cosY;
    const rightZ = -sinY;
    const rawYaw = normalizeAxis(-yawRad * R2D);
    const rawPitch = (+s.pitch || 0) * R2D;

    // ---- velocity, felt along the view heading (C:1244-1252)
    const velX = (+s.vx || 0) * 100;
    const velY = (+s.vy || 0) * 100;
    const velZ = (+s.vz || 0) * 100;
    const speed2D = Math.hypot(velX, velZ);
    const localFwd = velX * fwdX + velZ * fwdZ;
    const localRight = velX * rightX + velZ * rightZ;
    let aX = 0;
    let aZ = 0;
    if (dt > 0) {
      aX = (velX - lastVX) / dt;
      const aY = (velY - lastVY) / dt;
      aZ = (velZ - lastVZ) / dt;
      if (aX * aX + aY * aY + aZ * aZ > ACCEL_CUT * ACCEL_CUT) {
        aX = 0;
        aZ = 0;
      }
    }
    lastVX = velX;
    lastVY = velY;
    lastVZ = velZ;
    const localAccFwd = aX * fwdX + aZ * fwdZ;
    const localAccRight = aX * rightX + aZ * rightZ;
    const accK = 1 - Math.exp(-ACCEL_SMOOTH * dt);
    accFwd += (localAccFwd - accFwd) * accK;
    accRight += (localAccRight - accRight) * accK;

    // ---- actions: hard landing, safe roll, climb (section 15; A:837-1124)
    if (action !== lastAction) {
      if (action === 'hard') {
        dropSpring.v += HARD_LAND_DROP_KICK;
        jolt(HARD_LAND_JOLT);
        mountRoll.v += HARD_LAND_ROLL_KICK * k;
        exertion = Math.max(exertion, HARD_LAND_EXERTION);
      } else if (action === 'roll') {
        jolt(SAFE_ROLL_JOLT);
        exertion = Math.max(exertion, SAFE_ROLL_EXERTION);
      } else if (climbing && s.caught) {
        jolt(CLIMB_CATCH_JOLT);
        mountRoll.v += CLIMB_CATCH_ROLL * motion;
        exertion = Math.max(exertion, CLIMB_CATCH_EXERTION);
      } else if (lastAction === 'climb' && s.letGo) {
        jolt(CLIMB_LET_GO_JOLT);
      }
      lastAction = action;
    }
    if (climbing && s.hand) jolt(CLIMB_HAND_JOLT);
    let dropTarget = 0;
    let dropOmega = ACTION_DROP_REST[0];
    let dropZeta = ACTION_DROP_REST[1];
    let frameRotP = 0;
    let frameRotR = 0;
    let frameOffX = 0;
    let rollTurn = 0;
    const actionTime = +s.actionTime || 0;
    if (action === 'hard') {
      const downTime = HARD_LAND_DOWN + HARD_LAND_HOLD;
      let down = 1;
      if (actionTime < downTime) {
        dropOmega = HARD_LAND_SPRING[0];
        dropZeta = HARD_LAND_SPRING[1];
      } else {
        const U = clamp((actionTime - downTime) / Math.max(HARD_LAND_GET_UP, 0.05), 0, 1);
        down = 1 - smoothStep(0, 1, U);
        dropOmega = HARD_LAND_SPRING[2];
        dropZeta = HARD_LAND_SPRING[3];
      }
      dropTarget = HARD_LAND_DROP * clamp(+s.severity || 1, 1, SEVERITY_MAX) * down;
      const low = clamp(dropSpring.x / Math.max(HARD_LAND_DROP, 1), 0, HARD_LAND_LOW_MAX);
      frameRotP = -HARD_LAND_NOD * low;
      frameRotR = HARD_LAND_ROLL * low;
      frameOffX = HARD_LAND_FORWARD * low;
    } else if (action === 'roll') {
      const A = clamp(actionTime / Math.max(SAFE_ROLL_TIME, 0.1), 0, 1);
      rollTurn = A >= 1 ? 0 : -360 * easeInOut(A, SAFE_ROLL_EASE);
      dropTarget = SAFE_ROLL_DROP * Math.pow(Math.max(Math.sin(PI * Math.min(A * SAFE_ROLL_DROP_SHAPE[0], 1)), 0), SAFE_ROLL_DROP_SHAPE[1]);
      dropOmega = SAFE_ROLL_SPRING[0];
      dropZeta = SAFE_ROLL_SPRING[1];
      frameRotR = SAFE_ROLL_SWAY * Math.sin(TAU * A);
    } else if (climbing) {
      const A = clamp(+s.actionAlpha || 0, 0, 1);
      frameRotP = CLIMB_TIP * Math.sin(PI * A);
      frameRotR = CLIMB_SWAY * Math.sin(TAU * A);
    }
    springStep(dropSpring, dropTarget, dropOmega, dropZeta, dt);
    const actionFast = 1 - Math.exp(-ACTION_FAST * dt);
    actionRotP += (frameRotP * k - actionRotP) * actionFast;
    actionRotR += (frameRotR * k - actionRotR) * actionFast;
    actionOffX += (frameOffX - actionOffX) * actionFast;
    if (k <= 0) rollTurn = 0;
    if (limpAlpha > 0.001) exertion = Math.max(exertion, LIMP_EXERTION);

    // ---- the legs (section 7.5; C:1108-1228)
    {
      const moving = speed2D > BODY_MOVING_SPEED;
      const delta = normalizeAxis(rawYaw - bodyYaw);
      if (dead) {
        bodyYaw = rawYaw;
      } else if (moving) {
        bodyYaw += delta * (1 - Math.exp(-BODY_FOLLOW_SPEED * dt));
        turningOnSpot = false;
        turnStepAccum = 0;
      } else {
        if (Math.abs(delta) > FREE_LOOK_ANGLE) turningOnSpot = true;
        if (turningOnSpot) {
          const speed = TURN_STEP_SPEED * clamp(Math.abs(delta) / TURN_STEP_REF[0], TURN_STEP_REF[1], 1);
          const step = clamp(delta, -speed * dt, speed * dt);
          bodyYaw += step;
          turnStepAccum += Math.abs(step);
          if (turnStepAccum > TURN_STEP_EVERY) {
            turnStepAccum -= TURN_STEP_EVERY;
            footIndex ^= 1;
            heelStrike(TURN_STEP_STRIKE * motion);
          }
          if (Math.abs(normalizeAxis(rawYaw - bodyYaw)) < TURN_STEP_DONE) {
            turningOnSpot = false;
            turnStepAccum = 0;
          }
        }
      }
      bodyYaw = normalizeAxis(bodyYaw);
    }

    // ---- body motion (section 7.2; C:1232-1406)
    moveAlpha = fInterpTo(moveAlpha, (grounded && speed2D > MOVE_SPEED_MIN && !dead) ? 1 : 0, dt, MOVE_ALPHA_SPEED);
    runAlpha = fInterpTo(runAlpha, clamp((speed2D - WALK_SPEED_REF) / Math.max(RUN_SPEED_REF - WALK_SPEED_REF, 1), 0, 1), dt, RUN_ALPHA_SPEED);
    sprintAlpha = fInterpTo(sprintAlpha, (sprinting && speed2D > WALK_SPEED_REF * SPRINT_SPEED_SHARE) ? 1 : 0, dt, SPRINT_ALPHA_SPEED);
    crouchAlpha = fInterpTo(crouchAlpha, crouched ? 1 : 0, dt, CROUCH_ALPHA_SPEED);
    const slidingNow = sliding || (crouched && speed2D > RUN_SPEED_REF * SLIDE_SPEED_SHARE);
    exertion = clamp(exertion + (sprintAlpha > 0.5 ? EXERTION_GAIN : -EXERTION_RECOVERY) * dt, limpAlpha > 0.001 ? LIMP_EXERTION : 0, 1);
    const scale = motion * (dead ? 0 : 1) * (crouched ? CROUCH_MOTION_SCALE : 1) * lerp(1, AIM_MOTION_SCALE, kitAim);

    if (grounded && speed2D > STEP_SPEED_MIN && !slidingNow) {
      const limpPace = lerp(1, LIMP_PACE[0], limpAlpha) * (1 + limpAlpha * (Math.sin(stepPhase) > 0 ? LIMP_PACE[1] : LIMP_PACE[2]));
      const stepsPerSecond = lerp2(CADENCE, runAlpha) * (crouched ? CROUCH_CADENCE : 1) * limpPace;
      const prev = stepPhase;
      const next = prev + PI * stepsPerSecond * dt;
      if (Math.floor(next / PI) !== Math.floor(prev / PI)) {
        footIndex ^= 1;
        heelStrike(lerp2(HEEL_STRIKE_GAIN, runAlpha) * clamp(speed2D / Math.max(WALK_SPEED_REF, 1), HEEL_STRIKE_SPEED_MIN, 1) * scale);
        if (!dead) footstep(crouched ? 'crouch' : runAlpha > 0.5 ? 'run' : 'walk', clamp(speed2D / RUN_SPEED_REF, 0.35, 1));
      }
      stepPhase = next % TAU;
    }

    if (falling) fallSpeed = Math.max(fallSpeed, -velY);
    let landed = -1;
    if (pendingLand >= 0) {
      if (sinceLand > LAND_REPEAT_GUARD) landed = pendingLand;
      pendingLand = -1;
    } else if (wasFalling && !falling && !climbing && sinceLand > LAND_REPEAT_GUARD) {
      landed = s.land > 0 ? s.land * 100 : fallSpeed;
    }
    if (landed >= 0) {
      if (dead) sinceLand = 0;
      else landing(landed);
    }
    if (wasFalling && !falling) fallSpeed = 0;
    if (!wasFalling && falling && velY > TAKEOFF_SPEED && lastAction !== 'climb') {
      if (!dead) footstep('scuff', 0.8);
      mountPitch.v += TAKEOFF_PITCH * motion;
      mountZ.v += TAKEOFF_LIFT * motion;
    }
    wasFalling = falling;

    springStep(mountZ, 0, MOUNT_FREQUENCY, MOUNT_DAMPING, dt);
    springStep(mountPitch, 0, MOUNT_FREQUENCY, MOUNT_DAMPING, dt);
    springStep(mountRoll, 0, MOUNT_FREQUENCY * 0.85, MOUNT_DAMPING, dt);
    const leanScale = motion * (dead ? 0 : 1);
    const pitchTarget = grounded ? clamp(-localAccFwd * ACCEL_PITCH, -MAX_ACCEL_LEAN, MAX_ACCEL_LEAN) * leanScale : 0;
    const rollTarget = grounded ? clamp(localAccRight * ACCEL_ROLL, -MAX_ACCEL_LEAN, MAX_ACCEL_LEAN) * leanScale : 0;
    springStep(leanPitch, pitchTarget, LEAN_SPRING[0], LEAN_SPRING[1], dt);
    springStep(leanRoll, rollTarget, LEAN_SPRING[0], LEAN_SPRING[1], dt);

    breathPhase = (breathPhase + TAU * lerp2(BREATH_RATE, exertion) * dt) % TAU;
    noiseTime += dt;

    const amp = moveAlpha * scale;
    const breath = Math.sin(breathPhase);
    const breathScale = motion * (dead ? 0 : 1) * lerp(1, AIM_STILL_SCALE, kitAim) * settle;
    const hand = HANDHELD_OFFSET * motion * (1 + HAND_MOVE_GAIN[0] * moveAlpha) * settle;
    const handAngle = HANDHELD_ANGLE * motion * (1 + HAND_MOVE_GAIN[1] * moveAlpha) * lerp(1, AIM_STILL_SCALE, kitAim) * settle;
    const jitter = MICRO_JITTER * motion * settle;
    const sinStep = Math.sin(stepPhase);
    const cos2Step = Math.cos(2 * stepPhase);

    let offY = lerp2(BOB_LATERAL, runAlpha) * amp * sinStep + noise(1, HANDHELD_FREQUENCY) * hand;
    let offZ = -lerp2(BOB_VERTICAL, runAlpha) * amp * cos2Step
      + breath * lerp2(BREATH_HEIGHT, exertion) * breathScale
      + mountZ.x
      + noise(2, HANDHELD_FREQUENCY) * hand;
    let motPitch = -lerp2(BOB_PITCH, runAlpha) * amp * cos2Step
      + breath * lerp2(BREATH_PITCH, exertion) * breathScale
      + mountPitch.x + leanPitch.x
      + SPRINT_PITCH * sprintAlpha * motion
      + noise(3, HANDHELD_FREQUENCY) * handAngle
      + perlin1(noiseTime * JITTER[0] + JITTER[1]) * jitter;
    const motYaw = lerp2(BOB_YAW, runAlpha) * amp * sinStep
      + noise(4, HANDHELD_FREQUENCY) * handAngle
      + perlin1(noiseTime * JITTER[2] + JITTER[3]) * jitter;
    let motRoll = lerp2(BOB_ROLL, runAlpha) * amp * sinStep
      + mountRoll.x + leanRoll.x
      + clamp(localRight * STRAFE_ROLL, -STRAFE_ROLL_MAX, STRAFE_ROLL_MAX) * motion * (dead ? 0 : 1)
      + noise(5, HANDHELD_FREQUENCY) * handAngle * HAND_ROLL_SHARE;
    if (limpAlpha > 0.001) {
      const hurt = Math.max(sinStep, 0) * moveAlpha;
      const limp = limpAlpha * motion * (dead ? 0 : 1);
      offZ -= LIMP_STEP[0] * hurt * limp;
      motRoll += (LIMP_STEP[1] * hurt - LIMP_IDLE_ROLL * (1 - moveAlpha)) * limp;
      motPitch -= LIMP_STEP_PITCH * hurt * limp;
    }
    slideTilt = fInterpTo(slideTilt, sliding && !dead ? 1 : 0, dt, SLIDE_TILT[2]);
    motRoll += SLIDE_TILT[0] * slideTilt * motion;
    motPitch += SLIDE_TILT[1] * slideTilt * motion;
    if (slidingNow) {
      motPitch += noise(8, SLIDE_RUMBLE[1]) * SLIDE_RUMBLE[0] * motion;
      motRoll += noise(9, SLIDE_RUMBLE[3]) * SLIDE_RUMBLE[2] * motion;
      offZ += noise(10, SLIDE_RUMBLE[5]) * SLIDE_RUMBLE[4] * motion;
    }

    // ---- view, step 1: aim tracking and the lead (section 8; C:1537-1585)
    let turnedX = normalizeAxis(rawYaw - aimYawPrev);
    let turnedY = rawPitch - aimPitchPrev;
    aimYawPrev = rawYaw;
    aimPitchPrev = rawPitch;
    if (Math.abs(turnedX) > VIEW_CUT_DEG || Math.abs(turnedY) > VIEW_CUT_DEG) {
      turnedX = 0;
      turnedY = 0;
      leadX = 0;
      leadY = 0;
      leadVX = 0;
      leadVY = 0;
    }
    // section 11.1: the aim blend the whole view part uses
    aimProgress = fInterpConstantTo(aimProgress, kitAim, dt, 1 / (kitAim > aimProgress ? AIM_TIME : AIM_LOWER_TIME));
    aimBlend = smoothStep(0, 1, aimProgress);
    const ADS = aimBlend;
    if (dt > 0) {
      const rk = 1 - Math.exp(-AIM_RATE_FOLLOW * dt);
      aimRateX += (turnedX / dt - aimRateX) * rk;
      aimRateY += (turnedY / dt - aimRateY) * rk;
    }
    {
      const direct = lerp(lerp(VIEW_DIRECTNESS, SPRINT_VIEW_DIRECTNESS, sprintAlpha), AIM_VIEW_DIRECTNESS, ADS);
      const leadKnee = Math.max(lerp(SWAY_RATE_KNEE[0], SWAY_RATE_KNEE[1], ADS), 1);
      const leadPower = lerp(SWAY_RATE_POWER[0], SWAY_RATE_POWER[1], ADS);
      const rate = Math.hypot(aimRateX, aimRateY);
      const leadShare = Math.min(Math.pow(Math.min(rate / leadKnee, LEAD_RATE_MAX), Math.max(leadPower - 1, 0)), 1);
      const held = (1 - clamp(direct, 0, 1)) * leadShare * k * (dead ? 0 : 1);
      leadX += turnedX * held;
      leadY += turnedY * held;
      const omega = lerp(LEAD_RETURN_FREQUENCY, AIM_LEAD_RETURN_FREQUENCY, ADS);
      const sx = { x: leadX, v: leadVX };
      springStep(sx, 0, omega, LEAD_DAMPING, dt);
      leadX = sx.x;
      leadVX = sx.v;
      sx.x = leadY;
      sx.v = leadVY;
      springStep(sx, 0, omega, LEAD_DAMPING, dt);
      leadY = sx.x;
      leadVY = sx.v;
      const limX = Math.max(lerp(MAX_LEAD[0], AIM_MAX_LEAD[0], ADS), 0.01);
      const limY = Math.max(lerp(MAX_LEAD[1], AIM_MAX_LEAD[1], ADS), 0.01);
      const over = Math.sqrt((leadX / limX) * (leadX / limX) + (leadY / limY) * (leadY / limY));
      if (over > 1) {
        leadX /= over;
        leadY /= over;
        leadVX *= LEAD_LIMIT_DAMP;
        leadVY *= LEAD_LIMIT_DAMP;
      }
    }
    const viewYaw = rawYaw - leadX;
    const viewPitch = rawPitch - leadY;

    // ---- view, step 2: roll, stance, final rotation (section 9; C:1587-1638)
    const turnRollTarget = clamp(aimRateX * TURN_ROLL, -MAX_TURN_ROLL, MAX_TURN_ROLL) * lerp(1, TURN_ROLL_AIM_SCALE, ADS) * motion;
    springStep(turnRoll, turnRollTarget, TURN_ROLL_SPRING[0], TURN_ROLL_SPRING[1], dt);
    const lean = clamp(+s.lean || 0, -LEAN_LIMIT, LEAN_LIMIT) * (dead ? 0 : 1);
    const viewRoll = motRoll + turnRoll.x + lean * LEAN_ANGLE + actionRotR;

    if (wasSliding && !sliding) slideRecent = SLIDE_RECENT;
    else if (slideRecent > 0) slideRecent = Math.max(slideRecent - dt, 0);
    wasSliding = sliding;
    const target = STANCE_CROUCH_DROP * stanceGoal(s, crouchNow) + (sliding ? SLIDE_DROP : 0);
    lastCrouch = crouchNow;
    if (Math.abs(target - stanceTargetPrev) > 0.01) {
      stanceGoingDown = target > stanceTargetPrev;
      stanceTargetPrev = target;
      stanceUpFromSlide = !stanceGoingDown && slideRecent > 0;
    }
    const slideDown = stanceGoingDown && sliding;
    const slideUp = !stanceGoingDown && stanceUpFromSlide;
    const sSpring = slideDown ? SLIDE_DOWN : slideUp ? SLIDE_UP : stanceGoingDown ? STANCE_DOWN : STANCE_UP;
    springStep(stance, target, sSpring[0], sSpring[1], dt);
    const stancePitch = clamp(-stance.v * STANCE_PITCH_PER_SPEED, -STANCE_PITCH_MAX, STANCE_PITCH_MAX) * k;

    let shakePitch = motPitch + stancePitch + actionRotP;
    let shakeYaw = motYaw;

    // ---- the game's own shakes, added on top (section 14)
    let locFwd = 0;
    let locRight = 0;
    let locUp = 0;
    for (let i = 0; i < SHAKES_MAX; i++) {
      const sh = shakes[i];
      if (!sh.on) continue;
      sh.t += dt;
      const d = sh.def;
      if (sh.t >= d.time) {
        sh.on = false;
        continue;
      }
      const w = Math.min(d.fadeIn > 0 ? sh.t / d.fadeIn : 1, d.fadeOut > 0 ? (d.time - sh.t) / d.fadeOut : 1, 1) * k;
      shakePitch += w * sh.ampP * Math.sin(sh.phP + d.freq * sh.t);
      shakeYaw += w * sh.ampY * Math.sin(sh.phY + d.freq * sh.t);
      if (sh.loc) {
        locFwd += w * d.loc[0] * Math.sin(sh.ph0 + d.locFreq[0] * sh.t);
        locRight += w * d.loc[1] * Math.sin(sh.ph1 + d.locFreq[1] * sh.t);
        locUp += w * d.loc[2] * Math.sin(sh.ph2 + d.locFreq[2] * sh.t);
      }
    }
    if (sliding && !rig.sliding && !dead) startShake(SLIDE_SHAKE, 1, 1, rand() * TAU, rand() * TAU, 'slide');
    rig.sliding = sliding;

    const outPitch = clamp(viewPitch + shakePitch, -VIEW_PITCH_LIMIT, VIEW_PITCH_LIMIT);
    const outYaw = viewYaw + shakeYaw;
    const q = cam.quaternion;
    quatFromRot(outPitch, outYaw, viewRoll, q);
    if (Math.abs(rollTurn) > 0.01) quatPitchLocal(q, rollTurn);

    // ---- view, step 3: where the camera is (section 10; C:1675-1725)
    const feetY = (+s.eyeY || 0) - (EYE_H + (EYE_H_CROUCH - EYE_H) * crouchNow);
    const stepped = (+s.stepped || 0) * 100;
    if (stepped !== 0 && Math.abs(stepped) < STEP_SMOOTH_MAX) stepLift.x -= stepped;
    springStep(stepLift, 0, STEP_SMOOTH[0], STEP_SMOOTH[1], dt);
    let fwd = CHEST_MOUNT[0];
    let right = CHEST_MOUNT[1];
    let up = CHEST_MOUNT[2];
    if (Math.abs(lean) > 0.001) {
      const wanted = Math.abs(lean) * LEAN_OFFSET;
      const room = typeof s.leanRoom === 'number' ? clamp(s.leanRoom, 0, 1) : 1;
      fwd += Math.abs(lean) * LEAN_FORWARD * room;
      right += Math.sign(lean) * wanted * room;
      up -= Math.abs(lean) * LEAN_DROP;
    }
    fwd += actionOffX + locFwd;
    right += locRight;
    let h = STAND_EYE_HEIGHT - stance.x + up + offZ - dropSpring.x + stepLift.x + locUp;
    if (h < FLOOR_CLEARANCE) h = FLOOR_CLEARANCE;
    const bodyRad = -bodyYaw * D2R;
    const bodyRightX = Math.cos(bodyRad);
    const bodyRightZ = -Math.sin(bodyRad);
    const pos = cam.position;
    const feetX = +s.eyeX || 0;
    const feetZ = +s.eyeZ || 0;
    pos.x = feetX + fwdX * fwd / 100 + rightX * right / 100 + bodyRightX * offY / 100;
    pos.y = feetY + h / 100;
    pos.z = feetZ + fwdZ * fwd / 100 + rightZ * right / 100 + bodyRightZ * offY / 100;

    // ---- field of view (section 13.1; C:1640-1659): 120 at all times, aiming does not zoom
    const zoom = Math.max(lerp(1, AIM_ZOOM, ADS), 0.1);
    const fovH = zoom === 1 ? baseFov : clamp(2 * Math.atan(Math.tan(baseFov * D2R * 0.5) / zoom) * R2D, 5, 170);

    // ---- dying (section 16; T:126-160)
    let outRoll = viewRoll;
    if (!dead) {
      aliveLoc.x = pos.x;
      aliveLoc.y = pos.y;
      aliveLoc.z = pos.z;
      aliveQuat.x = q.x;
      aliveQuat.y = q.y;
      aliveQuat.z = q.z;
      aliveQuat.w = q.w;
      hasAlive = true;
      deathSeconds = -1;
    } else {
      if (deathSeconds < 0) {
        deathSeconds = 0;
        fallen.pitch = 0;
        fallen.yaw = rawYaw;
        fallen.roll = FALLEN_ROLL[0];
      } else {
        deathSeconds += dt;
      }
      if (typeof s.killYaw === 'number' && s.killYaw === s.killYaw) {
        const a = clamp(KILL_TURN_SPEED * dt, 0, 1);
        fallen.pitch += (KILL_LOOK_PITCH - fallen.pitch) * a;
        fallen.yaw += normalizeAxis(-s.killYaw * R2D - fallen.yaw) * a;
        fallen.roll += (FALLEN_ROLL[1] - fallen.roll) * a;
      }
      const fy = -fallen.yaw * D2R;
      const fallenX = feetX - Math.sin(fy) * CHEST_MOUNT[0] / 100;
      const fallenY = feetY + FLOOR_CLEARANCE / 100;
      const fallenZ = feetZ - Math.cos(fy) * CHEST_MOUNT[0] / 100;
      quatFromRot(fallen.pitch, fallen.yaw, fallen.roll, fallenQuat);
      if (hasAlive && deathSeconds < DEATH_FALL_TIME) {
        const Tn = deathSeconds / DEATH_FALL_TIME;
        const drop = Tn * Tn;
        const tip = smoothStep(DEATH_TIP[0], DEATH_TIP[1], Tn);
        pos.x = lerp(aliveLoc.x, fallenX, drop);
        pos.y = lerp(aliveLoc.y, fallenY, drop);
        pos.z = lerp(aliveLoc.z, fallenZ, drop);
        quatSlerp(aliveQuat, fallenQuat, tip, q);
        if (Tn > DEATH_KNOCK[0]) {
          const knock = Math.sin((Tn - DEATH_KNOCK[0]) / (1 - DEATH_KNOCK[0]) * PI) * (1 - Tn) * DEATH_KNOCK[1];
          rotFromQuat(q, rotTmp);
          quatFromRot(rotTmp.pitch + knock, rotTmp.yaw, rotTmp.roll, q);
          pos.y += knock * DEATH_KNOCK[2] / 100;
        }
      } else {
        pos.x = fallenX;
        pos.y = fallenY;
        pos.z = fallenZ;
        q.x = fallenQuat.x;
        q.y = fallenQuat.y;
        q.z = fallenQuat.z;
        q.w = fallenQuat.w;
      }
      rotFromQuat(q, rotTmp);
      outRoll = rotTmp.roll;
    }

    cam.fovH = fovH;
    cam.fov = verticalFov(fovH);
    cam.roll = -outRoll * D2R;
    cam.offset.x = pos.x - feetX;
    cam.offset.y = pos.y - (+s.eyeY || 0);
    cam.offset.z = pos.z - feetZ;

    rig.leadYaw = leadX;
    rig.leadPitch = leadY;
    rig.aimBlend = aimBlend;
    rig.aimProgress = aimProgress;
    rig.sprintAlpha = sprintAlpha;
    rig.crouchAlpha = crouchAlpha;
    rig.moveAlpha = moveAlpha;
    rig.runAlpha = runAlpha;
    rig.stepPhase = stepPhase;
    rig.breathPhase = breathPhase;
    rig.exertion = exertion;
    rig.shakePitch = shakePitch;
    rig.shakeYaw = shakeYaw;
    rig.viewRoll = viewRoll;
    rig.turnRoll = turnRoll.x;
    rig.stance = stance.x;
    rig.stanceVel = stance.v;
    rig.aimRateYaw = aimRateX;
    rig.aimRatePitch = aimRateY;
    rig.bodyYaw = bodyRad;
    rig.localVelX = localFwd;
    rig.localVelY = localRight;
    rig.localVelZ = velY;
    rig.localAccX = accFwd;
    rig.localAccY = accRight;
    rig.bobY = offY;
    rig.bobZ = offZ;
    rig.motPitch = motPitch;
    rig.motYaw = motYaw;
    rig.motRoll = motRoll;
    rig.mountZ = mountZ.x;
    rig.mountPitch = mountPitch.x;
    rig.mountRoll = mountRoll.x;
    rig.actionDrop = dropSpring.x;
    rig.rollTurn = rollTurn;
    rig.stepLift = stepLift.x;
  }

  function apply(camera) {
    const p = cam.position;
    const q = cam.quaternion;
    camera.position.set(p.x, p.y, p.z);
    camera.quaternion.set(q.x, q.y, q.z, q.w);
    const fov = cam.zoom > 1.001 ? 2 * Math.atan(Math.tan(cam.fov * D2R * 0.5) / cam.zoom) * R2D : cam.fov;
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  }

  return cam;
}
