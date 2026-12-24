// const.js: the numbers every part of the simulation shares. One place to tune the body.
//
// Movement numbers are the Unreal game's (docs/spec/weapons_actions_input.md section 9, cm turned
// into m). The few that the Unreal sources do not hold are marked "ours".
//
// Exports (all constants):
//   TICK_MS, TICK_S                      the room's tick: 50 ms
//   BODY_R                               body radius (a disc on the ground plane)
//   BODY_H, BODY_H_CROUCH                body height standing and crouched
//   EYE_H, EYE_H_CROUCH                  eye above the feet standing and crouched
//   STEP_H                               the highest edge a body walks up without jumping
//   SLOPE_MAX                            the steepest ramp a body walks, as rise per metre
//   CROUCH_TIME                          seconds for body.cr to go 0..1
//   GRAVITY, JUMP_SPEED, JUMP_HEIGHT     m/s^2, m/s, m (the height follows from the two)
//   FALL_SPEED_MAX                       terminal fall speed
//   JUMP_BUFFER, COYOTE_TIME             seconds a jump press is remembered / still works after walking off
//   SPRINT_LOCK                          seconds after a landing before sprint works again
//   SPEED_REF                            the weapon "Mobility" (m/s) the four speeds below are for
//   SPEED_WALK, SPEED_SPRINT, SPEED_CROUCH, SPEED_ADS
//                                        top speeds; aiming also halves the crouched speed
//                                        (SPEED_CROUCH * SPEED_ADS / SPEED_WALK). Another weapon, armour,
//                                        a lean or a limp is cmd.scale in stepBody (Mobility / SPEED_REF ...)
//   ACCEL_GROUND, BRAKE_GROUND, FRICTION_GROUND, AIR_CONTROL
//                                        Unreal's walking model: see move.js
//   DROP_MAX                             the highest ledge a bot steps off (nav.js)
//   SURF_*                               surface ids (what a foot or a bullet met), SURF_COUNT, SURF_NAMES
//   SURF_BY_MAT                          material key -> surface id (world.js surfOfMat reads it)
//   HIT_BODY_R, HIT_HEAD_R, HIT_NECK, HIT_CROWN, HIT_LEG, ZONE_HEAD, ZONE_BODY, ZONE_LIMB
//                                        the hit shapes of a soldier and the three hit zones

export const TICK_MS = 50;
export const TICK_S = 0.05;

// The capsule of the Unreal character: radius 55 cm, 200 cm tall, 150 cm crouched.
export const BODY_R = 0.55;
export const BODY_H = 2.0;
export const BODY_H_CROUCH = 1.5;
// The eye is 55 cm above the capsule's middle. Crouched, that middle is 25 cm lower and the kit
// slides its camera 33 cm further down: 58 cm below standing (docs/spec/camera.md section 4).
export const EYE_H = 1.55;
export const EYE_H_CROUCH = 0.97;
// Unreal's default MaxStepHeight (the sources set no other).
export const STEP_H = 0.45;
// Unreal's default walkable floor (normal z 0.71, about 44.8 degrees; the sources set no other).
export const SLOPE_MAX = 0.9918;
// Ours: Unreal changes the capsule at once and eases only the camera.
export const CROUCH_TIME = 0.2;

// GravityScale 1.5 on 980 cm/s^2, JumpZVelocity 500 cm/s: a 0.85 m jump, 0.68 s in the air.
export const GRAVITY = 14.7;
export const JUMP_SPEED = 5.0;
export const JUMP_HEIGHT = JUMP_SPEED * JUMP_SPEED / (2 * GRAVITY);
// Ours: the fastest fall (reached after 54 m; no map is that high).
export const FALL_SPEED_MAX = 40;
// Ours: two small helps for the hand, short enough not to be seen.
export const JUMP_BUFFER = 0.1;
export const COYOTE_TIME = 0.08;
// The kit's: no sprint for a quarter of a second after a landing.
export const SPRINT_LOCK = 0.25;

// Mobility 450 (TSR-9, pistols). walk = M * 0.62, sprint = M * 1.5 * 0.85, crouched = M * 0.5 * 0.7,
// aiming = M * 0.5 * 0.62.
export const SPEED_REF = 4.5;
export const SPEED_WALK = 2.79;
export const SPEED_SPRINT = 5.7375;
export const SPEED_CROUCH = 1.575;
export const SPEED_ADS = 1.395;

// Ours, snappier than the kit's MaxAcceleration 1300, BrakingDecelerationWalking 1500 (cm/s^2) and
// GroundFriction 6: a run is reached in 0.26 s (was 0.44), a stop from a run takes 0.14 s (was 0.2),
// and a strafe turns round in about half the time. AirControl 0.3 of the old acceleration is kept
// as it was in the air (0.18 of the new one).
export const ACCEL_GROUND = 22;
export const BRAKE_GROUND = 22;
export const FRICTION_GROUND = 8;
export const AIR_CONTROL = 0.18;

// Ours: a bot walks off anything up to this high (a container roof is 2.5 m).
export const DROP_MAX = 3.5;

export const SURF_CONCRETE = 0;
export const SURF_ASPHALT = 1;
export const SURF_DIRT = 2;
export const SURF_GRAVEL = 3;
export const SURF_METAL = 4;        // solid steel: plate, beams, painted machinery
export const SURF_METAL_THIN = 5;   // sheet steel that rings: container walls and roofs
export const SURF_GRATE = 6;
export const SURF_WOOD = 7;
export const SURF_BRICK = 8;
export const SURF_PLASTER = 9;
export const SURF_TILE = 10;
export const SURF_RUBBER = 11;      // rubber and lino: soft, quiet
export const SURF_PLASTIC = 12;
export const SURF_FABRIC = 13;
export const SURF_GLASS = 14;
export const SURF_FLESH = 15;       // never a map surface: for a bullet that met a body
export const SURF_COUNT = 16;

export const SURF_NAMES = [
  'concrete', 'asphalt', 'dirt', 'gravel', 'metal', 'metal_thin', 'grate', 'wood',
  'brick', 'plaster', 'tile', 'rubber', 'plastic', 'fabric', 'glass', 'flesh',
];

export const SURF_BY_MAT = {
  asphalt: SURF_ASPHALT,
  concrete: SURF_CONCRETE,
  concrete_dark: SURF_CONCRETE,
  dirt: SURF_DIRT,
  gravel: SURF_GRAVEL,
  metal_painted: SURF_METAL,
  metal_bare: SURF_METAL,
  metal_rust: SURF_METAL,
  corrugated: SURF_METAL_THIN,
  grate: SURF_GRATE,
  wood: SURF_WOOD,
  plywood: SURF_WOOD,
  brick: SURF_BRICK,
  plaster: SURF_PLASTER,
  adobe: SURF_PLASTER,
  stone: SURF_CONCRETE,
  sand: SURF_DIRT,
  tile: SURF_TILE,
  lino: SURF_RUBBER,
  rubber: SURF_RUBBER,
  plastic: SURF_PLASTIC,
  fabric: SURF_FABRIC,
  glass: SURF_GLASS,
};

// Ours: where a bullet meets a body. A soldier is two upright cylinders round the feet point, the
// body up to the neck and the head above it; the eye height (EYE_H .. EYE_H_CROUCH) places both.
// The room's bots are hit on these, and the room reads the zone of every hit from them.
export const HIT_BODY_R = 0.3;
export const HIT_HEAD_R = 0.15;
export const HIT_NECK = 0.14;       // the head starts this far under the eye
export const HIT_CROWN = 0.2;       // and ends this far over it
export const HIT_LEG = 0.55;        // a hit below this share of the eye height is a limb hit
export const ZONE_HEAD = 0;
export const ZONE_BODY = 1;
export const ZONE_LIMB = 2;
