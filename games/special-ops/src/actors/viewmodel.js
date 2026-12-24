// viewmodel.js: the player's own arms and gun, as the body camera on the chest sees them. They live in
// engine.vmScene, in the space of engine.vmCamera (the camera at the origin looking down -Z), and are
// drawn over the world with a narrower lens: at the picture's 120 degrees a gun 30 cm from the lens
// would be small and stretched, so it is drawn through 43.2 degrees (a gain of 2.46 on screen, the
// number logged from the Unreal game: docs/spec/camera.md 12.1). The pose follows that spec: the
// gun on the centre line, its sight 15 degrees under the centre at the hip and on the centre when
// aiming, hands' springs that lag a turn and overshoot, a step figure of eight, shot kick.
//
// Exported API
//   VM_GAIN, VM_FOV                       2.46 and the vertical fov (degrees) that gives it against the world's 88.5
//   createViewModel(engine, libs, opts) -> vm
//       libs: { mats, geo, fx (optional: spent cases are thrown through fx.shell) }
//       opts: { team: 0 | 1 (sleeves and gloves), shells: false to throw no cases }
//   vm.setWeapon(weaponId, parts)         builds the first-person gun and the hands that fit its grips
//   vm.update(dt, s)                      s: { aim 0..1, moveSpeed (m/s), strafe (m/s to the right), sprint 0..1
//                                         (the sprint carry: 1 let down and carried low across the body, 0 up in
//                                         the hold; the weapon system times it, weapons.carry), crouch 0..1,
//                                         onGround, lookDX, lookDY (this frame's turn in radians: yaw + to the
//                                         left, pitch + up), lean -1..1, kick (extra recoil 0..1 from the weapon
//                                         system, pushes the gun back and up), reloadT 0..1 (progress of a reload
//                                         started with reload() but driven from outside; leave 0 to let it run on
//                                         its own clock), time }. Optional: velY (m/s up), stepPhase (the camera's
//                                         own step phase, pi per step: the carry bounces on it), leadX, leadY
//                                         (degrees the aim is ahead of the picture), slide (boolean: the body
//                                         slides; the gun cants and drops)
//   vm.fire(strength)                     one shot: the stock back into the shoulder, the muzzle up, the action
//                                         cycles (a revolver's cylinder turns), a case leaves; strength (default 1)
//                                         scales the class's kick
//   vm.reload(seconds, { at, empty }) -> beats   the gun's own drill (guns.js family): box magazine and bolt
//                                         or charging handle, pistol magazine and slide, revolver cylinder,
//                                         ejector and speedloader, the empty and the partial one; `at` is the
//                                         share of `seconds` when the rounds go in (the magazine seats on it).
//                                         beats: [[seconds, name], ...], the sounds' moments: 'lower', 'mag_out',
//                                         'mag_drop', 'pouch', 'mag_in', 'bolt_back', 'bolt_release',
//                                         'slide_release', 'cylinder_open', 'cylinder_close', 'shell_in', 'raise'
//   vm.stopReload()                       a reload cut short (a swap, a climb, death): every part back in place
//   vm.swap(seconds, weaponId, parts)     gun down and up again; with a weaponId it is changed at the bottom
//   vm.setVisible(on, soft)               soft: put away by the body (a climb): down out of the picture, then gone
//   vm.muzzleWorld(out) -> out            where the muzzle shows, as a point of the world scene (for effects)
//   vm.aimWorld(out) -> out               the world direction a round goes, as the picture shows it: aimed, through
//                                         the dot on the sight's glass (kick included); from the hip, the lens's middle
//   vm.ejectWorld(outPos, outVel, dump)   the same for the ejection port, and the case's velocity (dump: a
//                                         revolver's cases falling out of the back of its open cylinder)
//   vm.sightAlign                         0..1: how far the sight is up on the lens's centre line
//   vm.reloadWeight                       0..1: how far the gun is in a reload's stance (the camera's own dip)
//   vm.carry                              0..1: the sprint carry as drawn
//   vm.kind, vm.gun, vm.triangles
//   vm.setTeam(team)
//   vm.dispose()

import { THREE } from '../three.js';
import { buildGun, gunInfo } from './guns.js';
import { SOLDIER_TEAMS } from './soldier.js';
import { modelNow, pieceGeometry, gunMaterial } from './models.js';
import { createHand, poseOf, mixPose, blankPose } from './hand.js';

export const VM_GAIN = 2.46;
export const VM_FOV = 43.2;

const PI = Math.PI;
const D2R = PI / 180;
const R2D = 180 / PI;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth01 = (x) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const span = (a, b, x) => smooth01((x - a) / (b - a));
const ease = (rate, dt) => 1 - Math.exp(-rate * dt);
const tanDeg = (d) => Math.tan(clamp(d, -80, 80) * D2R);

// docs/spec/camera.md 5.4 (degrees, centimetres)
const HIP_SIGHT = [0, 15];
const HIP_PISTOL = 19.5;           // a sidearm is held lower from the hip
const CROUCH_SIGHT = [0, -3];
const REACH = [-4, 4];
const AIM_EYE_RELIEF = 30;
// ours: the sprint carry, by how the gun is held: its turn in the lens's frame (radians, YXZ: muzzle down,
// muzzle in across the body to the left, top rolled out to the right) and where the firing hand is (metres:
// low in the picture, the gun across the bottom of it). s.sprint lets it down and brings it up (the weapon
// system drives it: down while running, up over the weapon's raise time, the time before it may fire).
const SPRINT_CARRY = {
  rifle: { rot: [-0.3, 0.7, -0.6], at: [0.09, -0.18, -0.28] },
  // a sidearm runs in the right hand alone, low at that side, muzzle to the ground; the left arm swings free
  pistol: { rot: [-0.8, 0.16, -0.22], at: [0.088, -0.148, -0.3] },
};
const SPRINT_CEILING = 15;        // degrees under the centre of the picture nothing of a carried gun rises above
const SPRINT_BOB = { up: 0.016, side: 0.013, roll: 0.075, nod: 0.05 };   // per footfall (m), per stride (m, rad)
// ours (quicker than camera.md 11.1's 0.5 and 0.4): the sights follow the hands' own aim time
const AIM_TIME = 0.2;
const AIM_LOWER_TIME = 0.15;
// a reload keeps the gun under the aim line: nothing of it may show above this many degrees under the centre
const RELOAD_CEILING = 1.5;
// Reload stances, in the lens's frame: the turn of the gun (radians, YXZ: muzzle up, muzzle left, roll; a
// clockwise roll turns the magazine well toward the left hand) and where its anchor (the well; a revolver's
// crane) is held (metres). The anchor stays low in the picture and the whole gun under the aim line.
const RELOAD_POSES = {
  box: {
    tilt: { rot: [0.10, 0.30, -1.02], at: [0.005, -0.068, -0.43] },
    slap: { rot: [0.10, 0.36, -0.75], at: [-0.015, -0.095, -0.43] },
    charge: { rot: [0.1, 0.34, -0.85], at: [-0.015, -0.095, -0.43] },
  },
  pistol: {
    tilt: { rot: [-0.08, 0.45, -1.05], at: [-0.02, -0.085, -0.32] },
    rack: { rot: [0.1, 0.45, -0.35], at: [0.0, -0.13, -0.36] },
  },
  revolver: {
    open: { rot: [0.12, 0.3, -0.62], at: [0.0, -0.105, -0.31] },
    eject: { rot: [0.85, 0.22, -0.4], at: [0.01, -0.2, -0.3] },
    load: { rot: [-0.5, 0.26, -0.55], at: [-0.01, -0.1, -0.3] },
  },
};
const POUCH = [-0.17, -0.43, -0.17];       // the vest pouch, below the bottom of the picture (lens frame)
const AWAY = [-0.1, -0.24, -0.25];         // where a left hand with nothing to do waits, under the picture
const RUN_LEFT = [-0.24, -0.3, -0.24];     // the free left hand of a sprint with a sidearm: below the picture
const SETTLE = 0.24;              // seconds in which a pose that was broken off flows into the next one
const KICK_BACK_MAX = 6;          // cm the stock may travel into the shoulder
const SWAY_RATE_KNEE = [45, 140];
const SWAY_RATE_POWER = [1.25, 2.2];
const WALK_REF = 280;
const RUN_REF = 575;
const LEAN_ANGLE = 17;
const WEAPON_ROLL_FOLLOW = 0.7;
const KICK_BY_KIND = { pistol: 1.3, smg: 0.85, carbine: 0.9, rifle: 1, lmg: 1.28, dmr: 1.25, shotgun: 1.8, sniper: 2.3 };

const UPPER = 0.29;
const ELBOW_LOW = -0.27;
const ELBOW_OUT = 0.15;
const WRIST_MOST = 46 * D2R;      // how far a wrist bends
const FORE = 0.275;

function spring(s, target, omega, zeta, dt) {
  if (dt <= 0) return;
  const steps = Math.min(Math.max(Math.ceil(dt * 240), 1), 30);
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    s.v += (-omega * omega * (s.x - target) - 2 * zeta * omega * s.v) * h;
    s.x += s.v * h;
  }
}
function rateCurve(rate, knee, power) {
  const size = Math.abs(rate);
  if (size < 1e-4 || knee <= 1e-4) return rate;
  return Math.sign(rate) * knee * Math.pow(size / knee, Math.max(power, 0.1));
}
function towardConst(cur, target, dt, speed) {
  const d = target - cur;
  if (d * d < 1e-8) return target;
  const step = speed * dt;
  return cur + clamp(d, -step, step);
}

// Smooth one-dimensional noise in about -1..1 (the size the spec's drift numbers are written for).
const PERM = new Uint8Array(512);
{
  let a = 1234567;
  const p = [];
  for (let i = 0; i < 256; i++) p.push(i);
  for (let i = 255; i > 0; i--) {
    a = (a * 1664525 + 1013904223) >>> 0;
    const j = a % (i + 1);
    const t = p[i];
    p[i] = p[j];
    p[j] = t;
  }
  for (let i = 0; i < 512; i++) PERM[i] = p[i & 255];
}
function perlin1(x) {
  const xf = Math.floor(x);
  const xi = xf & 255;
  const f = x - xf;
  const g = (h) => ((h & 15) < 8 ? (h & 15) - 8 : (h & 15) - 7) / 8;
  const a = g(PERM[xi]) * f;
  const b = g(PERM[xi + 1]) * (f - 1);
  const u = f * f * f * (f * (f * 6 - 15) + 10);
  return 2 * (a + (b - a) * u);
}

const _m4 = new THREE.Matrix4();
const _e = new THREE.Euler();
const _dir = new THREE.Vector3();
const _pole = new THREE.Vector3();
const _nrm = new THREE.Vector3();
const _X = new THREE.Vector3();
const _Y = new THREE.Vector3();
const _Z = new THREE.Vector3();

// Two bones from A toward T bending toward the pole; each bone hangs down its own -Y at rest and an
// arm at rest bends with its elbow back (+Z).
function solveArm(A, T, l1, l2, pole, q1, q2, mid, end) {
  _dir.subVectors(T, A);
  const d = Math.max(_dir.length(), 1e-5);
  _dir.multiplyScalar(1 / d);
  const dc = clamp(d, Math.abs(l1 - l2) + 0.02, (l1 + l2) * 0.999);
  const cosA = clamp((l1 * l1 + dc * dc - l2 * l2) / (2 * l1 * dc), -1, 1);
  const sinA = Math.sqrt(1 - cosA * cosA);
  _pole.copy(pole).addScaledVector(_dir, -pole.dot(_dir));
  if (_pole.lengthSq() < 1e-8) _pole.set(0, -1, 0).addScaledVector(_dir, _dir.y);
  _pole.normalize();
  mid.copy(A).addScaledVector(_dir, l1 * cosA).addScaledVector(_pole, l1 * sinA);
  end.copy(A).addScaledVector(_dir, dc);
  _nrm.crossVectors(_dir, _pole).negate();
  _Y.subVectors(A, mid).normalize();
  _X.copy(_nrm).addScaledVector(_Y, -_nrm.dot(_Y)).normalize();
  _Z.crossVectors(_X, _Y);
  q1.setFromRotationMatrix(_m4.makeBasis(_X, _Y, _Z));
  _Y.subVectors(mid, end).normalize();
  _X.copy(_nrm).addScaledVector(_Y, -_nrm.dot(_Y)).normalize();
  _Z.crossVectors(_X, _Y);
  q2.setFromRotationMatrix(_m4.makeBasis(_X, _Y, _Z));
}

// A rotation given the Unreal way (pitch up, yaw right, roll clockwise seen from behind), in degrees.
function ueQuat(out, pitch, yaw, roll) {
  return out.setFromEuler(_e.set(pitch * D2R, -yaw * D2R, -roll * D2R, 'YXZ'));
}

function frameQuat(out, yAxis, zAxis) {
  _Y.set(yAxis[0], yAxis[1], yAxis[2]).normalize();
  _Z.set(zAxis[0], zAxis[1], zAxis[2]);
  _Z.addScaledVector(_Y, -_Z.dot(_Y)).normalize();
  _X.crossVectors(_Y, _Z);
  return out.setFromRotationMatrix(_m4.makeBasis(_X, _Y, _Z));
}

// ---------------------------------------------------------------- hands and sleeves

// A gloved hand closed round a thing of radius R, in a hand frame of guns.js (the thing's axis is Y
// through the origin, the wrist toward +Z, a right hand's palm on +X). side -1 mirrors it into a left hand.
function buildHand(G, side, R, trigger, T) {
  const parts = [];
  const tone = new THREE.Color();
  // a shade lighter than the same glove on another player: up close a black glove has no fingers
  const add = (geo, hex) => parts.push(G.paintGeo(geo, tone.set(hex).lerp(GLOVE_LIFT, hex === T.dark ? 0.06 : 0.16)));
  const ys = [0.031, 0.0105, -0.0095, -0.0285];
  const lens = [0.07, 0.078, 0.073, 0.06];
  const rs = [0.0098, 0.0103, 0.0097, 0.0087];
  const phi0 = 95 * D2R;
  for (let i = 0; i < 4; i++) {
    const rho = R + rs[i] * 0.9;
    const pts = [];
    if (i === 0 && trigger) {
      // the trigger finger lies along the frame and into the guard
      pts.push([rho * Math.sin(phi0), ys[0], rho * Math.cos(phi0)], [R * 0.8 + 0.004, ys[0] + 0.005, -0.03], [R * 0.35 + 0.003, ys[0] + 0.007, -0.052], [0.001, ys[0] + 0.006, -0.064]);
    } else {
      const sweep = lens[i] / rho;
      for (let k = 0; k <= 5; k++) {
        const a = phi0 + sweep * k / 5;
        pts.push([rho * Math.sin(a), ys[i], rho * Math.cos(a)]);
      }
    }
    add(G.tubeGeo(pts, (t) => rs[i] * (1 - 0.14 * t), { radial: 7 }), T.glove);
  }
  // back of the hand, a guard over the knuckles, the heel of the thumb
  add(G.transformGeo(G.boxGeo(0.03, 0.094, 0.082, { bevel: 0.011 }), G.trs(R + 0.0155, 0.001, 0.034, 0, -0.06, 0)), T.glove);
  add(G.transformGeo(G.boxGeo(0.011, 0.084, 0.026, { bevel: 0.004 }), G.trs(R + 0.03, 0.001, 0.0, 0, -0.1, 0)), T.dark);
  add(G.transformGeo(G.boxGeo(0.006, 0.05, 0.036, { bevel: 0.002 }), G.trs(R + 0.0315, -0.002, 0.04, 0, -0.06, 0)), T.dark);
  add(G.transformGeo(G.capsuleGeo(0.0175, 0.05, { seg: 8, rings: 3 }), G.trs(R + 0.003, 0.03, 0.046, PI / 2, 0, 0.5)), T.glove);
  add(G.tubeGeo([[R + 0.005, 0.03, 0.05], [R * 0.45, 0.045, R + 0.013], [-R * 0.7, 0.048, R * 0.6 + 0.008], [-R - 0.008, 0.046, -0.014]], (t) => 0.0128 * (1 - 0.22 * t), { radial: 7 }), T.glove);
  // the wrist: a knob the cuff of the sleeve closes over
  add(G.transformGeo(G.capsuleGeo(0.032, 0.085, { seg: 10, rings: 3 }), G.trs(R + 0.013, -0.012, 0.07, PI / 2, 0, 0)), T.glove);
  add(G.transformGeo(G.boxGeo(0.07, 0.07, 0.018, { bevel: 0.006 }), G.trs(R + 0.013, -0.012, 0.094)), T.dark);
  const geo = G.mergeGeos(parts);
  if (side < 0) G.transformGeo(geo, new THREE.Matrix4().makeScale(-1, 1, 1));
  return geo;
}

// The sleeves' cloth by team, laid on as a gun's finish is (models.js gunMaterial).
const SLEEVES = [
  { tile: 0.36, tint: '#c3c9bd', dull: 0.4 },
  { tile: 0.36, tint: '#e6dcc8', dull: 0.25 },
];

const GLOVE_LIFT = new THREE.Color('#8a8a80');

const wristOf = (R, side, out) => out.set(side * (R + 0.013), -0.012, 0.078);

// ---------------------------------------------------------------- the view model

export function createViewModel(engine, libs, opts = {}) {
  const G = libs.geo;
  const mats = libs.mats;
  const cam = engine.vmCamera;
  // the lens the arms and gun are drawn through, and what it makes of a sideways move on screen
  cam.fov = opts.fov || VM_FOV;
  cam.updateProjectionMatrix();
  const GAIN = Math.tan(88.5 * D2R / 2) / Math.tan(cam.fov * D2R / 2);
  const rig = new THREE.Group();
  rig.name = 'viewmodel';
  engine.vmScene.add(rig);
  let team = opts.team === 1 ? 1 : 0;
  let seed = 9173;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // ---- arms: two sleeves a side, turned by the solver each frame
  const arms = [];
  let baked = null;                 // the model of the baked hands once it has come
  const handMats = [null, null];
  function handMat() {
    if (!handMats[team]) {
      const tex = mats.get(SOLDIER_TEAMS[team].camo).map;
      const d = SLEEVES[team];
      handMats[team] = gunMaterial(baked, { id: 'sleeve' + team, texture: () => tex, tile: d.tile, rough: 0.94, metal: 0, wear: 0, round: true, dull: d.dull, tint: d.tint });
      handMats[team].color.setScalar(1.5);      // the gloves: a studio's blacks are too deep for the game's light
    }
    return handMats[team];
  }
  function dropArm(a) {
    rig.remove(a.upper, a.fore);
    if (a.kept) return;             // the baked pieces are kept for the next one
    a.upper.geometry.dispose();
    a.fore.geometry.dispose();
    a.cuff.geometry.dispose();
  }
  function buildArms() {
    for (const a of arms) dropArm(a);
    arms.length = 0;
    const T = SOLDIER_TEAMS[team];
    baked = modelNow('gun_hands');
    if (baked) {
      for (let i = 0; i < 2; i++) {
        const upper = new THREE.Mesh(pieceGeometry(baked, 0, 'upper'), handMat());
        const fore = new THREE.Mesh(pieceGeometry(baked, 0, 'sleeve'), handMat());
        for (const m of [upper, fore]) m.receiveShadow = true;
        rig.add(upper, fore);
        arms.push({ upper, fore, cuff: null, kept: true });
      }
      return;
    }
    const camo = mats.get(T.camo);
    const fabric = mats.get('fabric', { vertexTint: true });
    for (let i = 0; i < 2; i++) {
      const upper = new THREE.Mesh(G.tubeGeo([[0, 0.03, 0], [0, -0.1, 0], [0, -0.2, 0], [0, -UPPER - 0.02, 0]], [0.058, 0.06, 0.054, 0.052], { radial: 12 }), camo);
      const fore = new THREE.Mesh(G.tubeGeo([[0, 0.035, 0], [0, -0.03, 0], [0, -0.12, 0], [0, -0.2, 0], [0, -FORE + 0.012, 0]], [0.048, 0.053, 0.049, 0.042, 0.039], { radial: 12 }), camo);
      // the glove's cuff and its strap, over the end of the sleeve
      const cuffGeo = G.mergeGeos([
        G.paintGeo(G.tubeGeo([[0, -FORE + 0.075, 0], [0, -FORE + 0.02, 0], [0, -FORE - 0.012, 0]], [0.0425, 0.041, 0.037], { radial: 12 }), T.glove),
        G.paintGeo(G.tubeGeo([[0, -FORE + 0.05, 0], [0, -FORE + 0.028, 0]], 0.0445, { radial: 12 }), T.dark),
      ]);
      const cuff = new THREE.Mesh(cuffGeo, fabric);
      fore.add(cuff);
      for (const m of [upper, fore, cuff]) m.receiveShadow = true;
      rig.add(upper, fore);
      arms.push({ upper, fore, cuff });
    }
  }
  buildArms();

  // ---- the gun and the hands on it
  let gun = null;
  let info = null;
  let kind = 'rifle';
  const hands = [null, null];       // meshes, children of the gun: [left, right]
  const handR = [0.018, 0.018];
  const sightPos = new THREE.Vector3();
  const muzzlePos = new THREE.Vector3();
  let forward = 0.3;
  let family = 'box';               // how it is reloaded (guns.js GUN_WEAPONS family)
  let hold = 'rifle';
  let bulky = false;                // a deep receiver (TSR-9): its reload is held further from the eye
  let boltCatch = false;            // an empty reload ends with a slap on the bolt catch, not a pull on a handle
  const magRest = new THREE.Vector3();
  const boltRest = new THREE.Vector3();
  const chargeRest = new THREE.Vector3();
  const ejectorRest = new THREE.Vector3();
  const cylMid = new THREE.Vector3();     // a revolver's cylinder centre, its back and its rod's tip (gun space, closed)
  const cylBack = new THREE.Vector3();
  const rodTip = new THREE.Vector3();
  const fMagP = new THREE.Vector3();
  const fMagQ = new THREE.Quaternion();
  const fChargeP = new THREE.Vector3();
  const fChargeQ = new THREE.Quaternion();
  const fSlideQ = new THREE.Quaternion();
  const fCylQ = new THREE.Quaternion();
  const fRodQ = new THREE.Quaternion();
  const fLoaderQ = new THREE.Quaternion();
  const wellPos = new THREE.Vector3();
  let chargePull = 0.05;
  let triangles = 0;
  let visible = true;

  function clearGun() {
    for (let i = 0; i < 2; i++) {
      if (hands[i]) {
        hands[i].root.removeFromParent();
        if (hands[i].stiff) hands[i].mesh.geometry.dispose();
        hands[i] = null;
      }
    }
    if (gun) {
      rig.remove(gun.root);
      gun.dispose();
      gun = null;
    }
  }

  // The gun's highest real points along its length, in its own space (what the reload's ceiling watches):
  // in each of TOP_BINS slices from muzzle to stock the top vertex and the two top corners (a canted gun
  // shows a corner highest), then the sight and the muzzle.
  const TOP_BINS = 10;
  const DIAG = [0, 1, -1];
  const tops = [];
  for (let i = 0; i < TOP_BINS * 3 + 2; i++) tops.push(new THREE.Vector3());
  let topCount = 0;
  function topProfile() {
    const inv = _m4.copy(gun.root.matrixWorld).invert();
    const m = new THREE.Matrix4();
    const p = new THREE.Vector3();
    let zMin = Infinity;
    let zMax = -Infinity;
    const meshes = [];
    gun.root.traverse((o) => { if (o.isMesh && o.geometry && o.geometry.attributes.position && o !== gun.mag && !gun.mag.children.includes(o)) meshes.push(o); });
    for (const o of meshes) {
      // every vertex of the file the piece is from, as the holds were fitted; the piece keeps its own box
      const b = new THREE.Box3().setFromBufferAttribute(o.geometry.attributes.position);
      m.multiplyMatrices(inv, o.matrixWorld);
      for (const z of [b.min.z, b.max.z]) {
        p.set(0, 0, z).applyMatrix4(m);
        zMin = Math.min(zMin, p.z);
        zMax = Math.max(zMax, p.z);
      }
    }
    const best = new Float32Array(TOP_BINS * 3).fill(-Infinity);
    const zSpan = Math.max(zMax - zMin, 0.01);
    for (const o of meshes) {
      m.multiplyMatrices(inv, o.matrixWorld);
      const a = o.geometry.attributes.position;
      for (let i = 0; i < a.count; i++) {
        p.fromBufferAttribute(a, i).applyMatrix4(m);
        const k = Math.min(TOP_BINS - 1, Math.max(0, Math.floor((p.z - zMin) / zSpan * TOP_BINS)));
        for (let d = 0; d < 3; d++) {
          const h = p.y + DIAG[d] * p.x;
          if (h > best[k * 3 + d]) { best[k * 3 + d] = h; tops[k * 3 + d].copy(p); }
        }
      }
    }
    topCount = 0;
    for (let k = 0; k < TOP_BINS * 3; k++) if (best[k] > -Infinity) tops[topCount++].copy(tops[k]);
    tops[topCount++].copy(sightPos);
    tops[topCount++].copy(muzzlePos);
  }

  let fingers = null;               // the left hand's finger pose as last set
  const setFingers = (pose) => { fingers = pose; hands[0].setPose(pose); };
  let lastParts = null;
  let lastSkin = '';
  // the jointed hands (hand.js), made once; until their model has come, a stiff one built here
  const jointed = [null, null];
  function makeHand(i, R) {
    const model = modelNow('hand');
    if (model) return jointed[i] || (jointed[i] = createHand(model, i === 0));
    const m = new THREE.Mesh(buildHand(G, i ? 1 : -1, R, i === 1, SOLDIER_TEAMS[team]), mats.get('fabric', { vertexTint: true }));
    m.receiveShadow = true;
    return { root: m, mesh: m, stiff: true, setPose() {}, setFore() {}, wrist: (out) => wristOf(R, i ? 1 : -1, out) };
  }
  // which row of grips.js each hold is
  const keys = { grip: '', right: '', mag: '', charge: '', cyl: '', loader: '' };
  const poseNow = blankPose();
  function keyOf(name) {
    switch (name) {
      case 'grip': case 'thumb': return keys.grip;
      case 'away': return 'rest';
      case 'catch': case 'catchIn': return 'press';
      case 'charge': case 'chargeBack': case 'slide': case 'slideBack': return keys.charge;
      case 'cyl': return keys.cyl;
      case 'rod': case 'rodIn': return 'point';
      case 'loaderBack': case 'loaderIn': case 'loaderOff': return keys.loader;
      default: return keys.mag;               // round the magazine, all the way from the vest
    }
  }
  const poseFor = (key) => poseOf(key) || poseOf('rest');
  // the left hand on its way from one hold to another: it lets go, travels open and closes as it arrives
  function leftPose(a, b, e) {
    const ka = keyOf(a);
    const kb = keyOf(b);
    if (ka === kb || e <= 0) setFingers(poseFor(ka));
    else if (e < 0.42) setFingers(mixPose(poseNow, poseFor(ka), poseOf('open'), smooth01(e / 0.42)));
    else setFingers(mixPose(poseNow, poseOf('open'), poseFor(kb), span(0.6, 1, e)));
  }

  function setWeapon(weaponId, parts, skin) {
    clearGun();
    if (!baked && modelNow('gun_hands')) buildArms();
    if (!weaponId) return;
    lastParts = parts || null;
    lastSkin = skin || '';
    info = gunInfo(weaponId);
    kind = info.kind;
    gun = buildGun(weaponId, parts, libs, { detail: 'fp', skin: lastSkin });
    rig.add(gun.root);
    gun.root.updateMatrixWorld(true);
    // the sight in the gun's own space, wherever it hangs (a pistol's rides the slide)
    gun.sight.getWorldPosition(sightPos);
    gun.root.worldToLocal(sightPos);
    gun.muzzle.getWorldPosition(muzzlePos);
    gun.root.worldToLocal(muzzlePos);
    topProfile();
    const sd = gun.sight.userData;
    forward = Math.max(sd.relief || 0.3, 0.02);
    family = gun.family || 'box';
    hold = gun.hold || 'rifle';
    magRest.copy(gun.mag.position);
    boltRest.copy(gun.bolt.position);
    chargeRest.copy(gun.charge.position);
    if (gun.ejector) ejectorRest.copy(gun.ejector.position);
    triangles = gun.triangles;
    const fitted = parts || info.parts;
    const under = ['vertical', 'stubby', 'angled'].find((g) => fitted.includes('grip_' + g)) || 'none';
    keys.right = info.model + '|right';
    keys.grip = info.model + '|' + under;
    keys.mag = info.model + '|mag';
    keys.charge = info.model + '|charge';
    keys.cyl = info.model + '|cyl';
    keys.loader = info.model + '|loader';
    for (let i = 0; i < 2; i++) {
      const frame = i ? gun.gripR : gun.gripL;
      handR[i] = frame.userData.radius || 0.018;
      const m = makeHand(i, handR[i]);
      m.root.position.copy(frame.position);
      m.root.quaternion.copy(frame.quaternion);
      const pose = poseFor(i ? keys.right : keys.grip);
      m.setPose(pose);
      if (i === 0) fingers = pose;
      gun.root.add(m.root);
      hands[i] = m;
      triangles += m.mesh.geometry.index.count / 3;
    }
    for (const a of arms) triangles += (a.upper.geometry.index.count + a.fore.geometry.index.count + (a.cuff ? a.cuff.geometry.index.count : 0)) / 3;
    // where the support hand goes in a reload: round the magazine, then to what is pulled
    chargePull = gun.chargeTravel || 0.05;
    bulky = info.model === 'tsr9' || info.kind === 'lmg';
    boltCatch = info.model === 'm4a1' || info.model === 'kestrel';
    // round the magazine, the wrist down and to the left as the gun lies in the reload's stance
    const tilt = (RELOAD_POSES[family] || RELOAD_POSES.box).tilt || RELOAD_POSES.revolver.open;
    v1.set(-0.42, -0.78, 0.36).applyQuaternion(q1.setFromEuler(_e.set(tilt.rot[0], tilt.rot[1], tilt.rot[2], 'YXZ')).invert());
    frameQuat(fMagQ, family !== 'box' ? [0.2, 1, -0.3] : [0, 1, -0.2], [v1.x, v1.y, v1.z]);
    if (gun.magFoot) {
      // the magazine's foot, pinched from below
      fMagP.copy(gun.magFoot).add(_X.set(0, family === 'box' ? 0.004 : -0.012, 0.006));
      wellPos.copy(gun.well);
    } else {
      fMagP.copy(magRest).add(_X.set(0, -0.085, -0.012));
      wellPos.copy(magRest).add(_X.set(0, -0.03, 0));
    }
    if (family === 'pistol') {
      // overhand on the back of the slide
      fChargeP.copy(gun.slideGrab || _X.set(0, 0.062, 0.03)).add(_Y.set(-0.006, 0, 0));
      frameQuat(fSlideQ, [0.15, 0.1, -1], [-0.65, 0.55, 0.5]);
      fChargeQ.copy(fSlideQ);
    } else if (info.model === 'm4a1') {
      // the bolt is let go with the catch on the left of the receiver: a slap, nothing is pulled
      fChargeP.set(-0.042, 0.052, -0.088);
      frameQuat(fChargeQ, [0, 1, -0.2], [-0.72, -0.45, 0.5]);
      chargePull = 0;
    } else if (info.model === 'kestrel') {
      // the bolt catch on the left of the body over the grip: a slap
      fChargeP.set(-0.036, 0.05, -0.03);
      frameQuat(fChargeQ, [0, 1, -0.2], [-0.72, -0.45, 0.5]);
      chargePull = 0;
    } else {
      fChargeP.copy(chargeRest).add(_X.set(-0.03, -0.004, 0.012));
      frameQuat(fChargeQ, [0.25, 1, 0], [-0.6, -0.45, 0.65]);
    }
    if (family === 'revolver' && gun.cylinder) {
      // the crane's pivot is gun.mag's place; the cylinder hangs in it
      cylMid.copy(magRest).add(gun.cylinder.position);
      cylBack.copy(gun.eject.position).add(cylMid);
      rodTip.copy(cylMid).setZ(cylMid.z - 0.108);
      wellPos.copy(magRest);
      frameQuat(fCylQ, [0, 0.3, -1], [-0.7, -0.5, 0.5]);
      frameQuat(fRodQ, [1, 0.2, 0], [0.1, -0.5, -0.85]);
      frameQuat(fLoaderQ, [0, 0.2, -1], [-0.3, -0.75, 0.6]);
    }
    rig.visible = visible;
  }

  // ---- motion state
  const S = () => ({ x: 0, v: 0 });
  // rRoll, rPitch (degrees), rLift (mm): the knocks a reload gives the gun (a magazine torn out, seated)
  const sw = { roll: S(), yaw: S(), pitch: S(), right: S(), up: S(), fwd: S(), kickP: S(), kickB: S(), kickR: S(), kickY: S(), kickU: S(), bump: S(), dip: S(),
    rRoll: S(), rPitch: S(), rLift: S() };
  let airVel = 0;
  let slideA = 0;
  // Every change of pose is a critically damped spring, so it starts and ends softly and may turn back at any moment.
  const aimS1 = S();
  const sprintS = S();
  const crouchS = S();
  const slideS = S();
  const awayS = S();                // 1: the gun is down out of the picture (a climb, a roll)
  let awayTo = 0;
  const speedS = S();
  // What was drawn last, and how far it was from the pose that took over (dies away over SETTLE): a reload cut
  // short, a switch in the middle of a switch. The gun about its grip in the lens's frame, the left hand and the
  // magazine in the gun's.
  let settleT = -1;
  let settleNew = false;
  let drawn = false;
  const lastGrip = new THREE.Vector3();
  const lastQ = new THREE.Quaternion();
  const lastHandP = new THREE.Vector3();
  const lastHandQ = new THREE.Quaternion();
  const lastMag = new THREE.Vector3();
  const offGrip = new THREE.Vector3();
  const offQ = new THREE.Quaternion();
  const offHandP = new THREE.Vector3();
  const offHandQ = new THREE.Quaternion();
  const offMag = new THREE.Vector3();
  const fingersFrom = blankPose();
  const fingersNow = blankPose();
  const NOTURN = new THREE.Quaternion();
  function settle() {
    if (!gun || !drawn) return;
    lastMag.copy(gun.mag.position);
    if (!gun.mag.visible) lastMag.copy(magRest).add(v1.set(0, -0.14, 0.01));
    mixPose(fingersFrom, fingers, fingers, 0);
    settleT = 0;
    settleNew = true;
  }
  const soft = (s, to, omega, dt) => {
    spring(s, to, omega, 1, dt);
    if (Math.abs(s.x - to) < 4e-4 && Math.abs(s.v) < 4e-3) { s.x = to; s.v = 0; }
    return s.x;
  };
  let aimBlend = 0;
  let sprintA = 0;
  let crouchA = 0;
  let groundA = 1;
  let stepPhase = 0;
  let breathPhase = 0;
  let exertion = 0;
  let noiseTime = 0;
  const aimRate = { X: 0, Y: 0 };
  const lead = { X: 0, Y: 0 };
  const leadVel = { X: 0, Y: 0 };
  const leadS = S();
  let fwdPrev = 0;
  let accelX = 0;
  let velY = 0;
  let wasGround = true;
  let crouchPrev = 0;
  let stanceV = 0;
  let boltT = 0;
  let reloadT = -1;
  let reloadDur = 1;
  let reloadSeen = 0;
  let reloadW = 0;
  let swapT = -1;
  let swapDur = 1;
  let swapTo = null;
  let boltHold = 0;
  let heldKey = '';
  let cylTurn = 0;                  // a revolver's cylinder: what it still has to turn (radians) and where it is
  let cylAt = 0;

  const gunPos = new THREE.Vector3();
  const gunQ = new THREE.Quaternion();
  const q1 = new THREE.Quaternion();
  const q2 = new THREE.Quaternion();
  const v1 = new THREE.Vector3();
  const v2 = new THREE.Vector3();
  const v3 = new THREE.Vector3();
  const pivot = new THREE.Vector3();
  const shoulder = new THREE.Vector3();
  const elbow = new THREE.Vector3();
  const wrist = new THREE.Vector3();
  const target = new THREE.Vector3();
  const caseP = new THREE.Vector3();
  const caseV = new THREE.Vector3();
  const handP = new THREE.Vector3();
  const handQ = new THREE.Quaternion();
  const pA = new THREE.Vector3();
  const pB = new THREE.Vector3();
  const qA = new THREE.Quaternion();
  const qB = new THREE.Quaternion();
  const poseP = new THREE.Vector3();
  const poseQ = new THREE.Quaternion();
  const invQ = new THREE.Quaternion();
  const SHOULDERS = [new THREE.Vector3(-0.19, -0.16, 0.1), new THREE.Vector3(0.22, -0.14, 0.1)];
  const POLES = [new THREE.Vector3(-0.35, -0.95, 0.15), new THREE.Vector3(0.6, -0.8, 0.2)];

  const noise = (s, f) => {
    const t = noiseTime * f;
    return perlin1(t + s * 17.31) * 1.6 + perlin1(t * 2.7 + s * 5.17) * 0.4;
  };

  // A round: the stock is driven back into the shoulder and the muzzle flips up, with a little roll and yaw
  // that differ every shot. Shouldered and sighted, more of it goes straight back and less into rotation.
  function fire(strength) {
    if (!gun) return;
    const I = (KICK_BY_KIND[kind] || 1) * clamp(strength === undefined ? 1 : +strength || 1, 0.4, 1.6);
    const turn = lerp(1, 0.5, aimBlend);
    // aimed, the dot is kept on the target: the kick goes back into the shoulder and works the sight left and right,
    // hardly lifting it (the user's call, 7 Dec 2026)
    const lift = lerp(1, 0.12, aimBlend);
    const side = lerp(1, 1.35, aimBlend);
    sw.kickB.v += 125 * I * (0.85 + 0.3 * rnd());
    sw.kickP.v += 105 * I * turn * lift * (0.8 + 0.4 * rnd());
    sw.kickU.v += 26 * I * turn * lift;
    sw.kickR.v += 80 * I * turn * (rnd() - 0.5) * 2;
    sw.kickY.v += 46 * I * turn * side * (rnd() - lerp(0.35, 0.5, aimBlend)) * 2;
    boltT = 1;
    // a revolver's cylinder turns a chamber on
    if (gun.cylinder) cylTurn += PI / 3;
    if (libs.fx && libs.fx.shell && opts.shells !== false && family !== 'revolver') {
      ejectWorld(caseP, caseV);
      libs.fx.shell(caseP, caseV, kind);
    }
  }

  // ---- reloads ---------------------------------------------------------------------------------------------
  // Each family's drill as keys on the reload's own clock (shares of the whole reload): the support hand's
  // path between named places, the gun's stance and how far it is in it, the magazine (in, in the hand,
  // falling, away), the bolt or slide, a revolver's crane, ejector and speedloader. `at` is the share at
  // which the rounds go in (the room's reloadAt / reload): what comes before is staged on [0, at] and the
  // rest on [at, 1], so the magazine seats on that moment for every gun. vm.reload hands the beats back, in
  // seconds, for the sound (and they knock the gun as they happen).
  let plan = null;
  let reloadEmpty = false;
  let beatNext = 0;
  const kk = { a: null, b: null, e: 0 };
  const DROPS = { mag: 0, loader: 1 };
  const dropT = [-1, -1];                    // seconds a let-go part has been falling (-1: not falling)
  const dropP = [new THREE.Vector3(), new THREE.Vector3()];
  const dropQ = [new THREE.Quaternion(), new THREE.Quaternion()];
  const dropV = [new THREE.Vector3(), new THREE.Vector3()];
  const dropSpin = new THREE.Quaternion();

  // keys [[t, value], ...]: the segment p is in (values a, b) and the eased share e through it
  function keyAt(keys, p) {
    if (p <= keys[0][0]) { kk.a = kk.b = keys[0][1]; kk.e = 0; return kk; }
    for (let i = 1; i < keys.length; i++) {
      if (p < keys[i][0]) {
        kk.a = keys[i - 1][1];
        kk.b = keys[i][1];
        kk.e = smooth01((p - keys[i - 1][0]) / Math.max(keys[i][0] - keys[i - 1][0], 1e-6));
        return kk;
      }
    }
    kk.a = kk.b = keys[keys.length - 1][1];
    kk.e = 1;
    return kk;
  }
  const numAt = (keys, p) => { keyAt(keys, p); return kk.a + (kk.b - kk.a) * kk.e; };
  const stateAt = (keys, p) => { let s = keys[0][1]; for (let i = 0; i < keys.length; i++) if (p >= keys[i][0]) s = keys[i][1]; return s; };

  function planReload(at, empty) {
    const dur = reloadDur;
    const T = (u) => u * at;
    const V = (v) => at + v * (1 - at);
    const P = { hand: null, pose: null, w: null, mag: null, bolt: [[0, 0]], charge: [[0, 0]], crane: null, rod: null, loader: null, lrounds: null, rounds: null, beats: [] };
    const beat = (t, name) => P.beats.push([clamp01(t), name]);
    beat(0.005, 'lower');
    if (family === 'revolver') {
      // latch, cylinder out; muzzle up and the ejector rod struck, the cases out; muzzle down, the
      // speedloader from the vest into the chambers and turned; let go, cylinder closed, back to the hold
      P.w = [[0, 0], [T(0.13), 1], [V(0.5), 1], [1, 0]];
      P.pose = [[0, 'open'], [T(0.2), 'open'], [T(0.3), 'eject'], [T(0.44), 'eject'], [T(0.66), 'load'], [V(0.08), 'load'], [V(0.24), 'open']];
      P.hand = [[0, 'grip'], [T(0.11), 'cyl'], [T(0.2), 'cyl'], [T(0.29), 'rod'], [T(0.32), 'rod'], [T(0.37), 'rodIn'], [T(0.42), 'rod'],
        [T(0.58), 'pouch'], [T(0.64), 'pouch'], [T(0.88), 'loaderBack'], [at, 'loaderIn'], [V(0.1), 'loaderOff'], [V(0.2), 'cyl'], [V(0.34), 'cyl'],
        [V(0.5), 'away'], [V(0.82), 'away'], [V(0.97), 'grip']];
      P.crane = [[0, 0], [T(0.12), 0], [T(0.2), 1], [V(0.2), 1], [V(0.33), 0]];
      P.rod = [[0, 0], [T(0.32), 0], [T(0.37), 1], [T(0.43), 0]];
      P.rounds = [[0, 'in'], [T(0.38), 'hide'], [at, 'in']];
      P.loader = [[0, 'hide'], [T(0.61), 'hand'], [at, 'in'], [V(0.04), 'drop']];
      P.lrounds = [[0, 'in'], [at, 'hide']];
      beat(T(0.12), 'cylinder_open');
      beat(T(0.33), 'mag_out');
      beat(T(0.38) + 0.32 / dur, 'mag_drop');
      beat(T(0.58), 'pouch');
      beat(at, 'shell_in');
      beat(V(0.32), 'cylinder_close');
      beat(V(0.62), 'raise');
    } else if (family === 'pistol') {
      // magazine out (it drops when empty, the left hand strips it when not), a fresh one from the vest
      // pushed home with the palm; empty, the slide is taken overhand and let go
      P.w = [[0, 0], [T(0.14), 1], [V(empty ? 0.46 : 0.3), 1], [1, 0]];
      P.pose = [[0, 'tilt'], [V(0.04), 'tilt'], [V(0.16), empty ? 'rack' : 'tilt'], [V(0.3), empty ? 'rack' : 'tilt'], [V(0.44), 'tilt']];
      if (empty) {
        // the slide stays back on its stop until the right thumb drops it; the left hand waits low and takes
        // the grip again as the gun comes upright
        P.hand = [[0, 'grip'], [T(0.12), 'away'], [T(0.5), 'pouch'], [T(0.58), 'pouch'], [T(0.84), 'under'], [at, 'mag'],
          [V(0.2), 'away'], [V(0.78), 'away'], [V(0.96), 'grip']];
        P.mag = [[0, 'in'], [T(0.13), 'drop'], [T(0.56), 'hand'], [at, 'in']];
        P.bolt = [[0, 1], [V(0.25), 1], [V(0.26), 0]];
        beat(T(0.13), 'mag_out');
        beat(T(0.13) + 0.36 / dur, 'mag_drop');
        beat(V(0.255), 'slide_release');
      } else {
        P.hand = [[0, 'grip'], [T(0.1), 'away'], [T(0.19), 'mag'], [T(0.22), 'mag'], [T(0.34), 'magDown'], [T(0.52), 'pouch'], [T(0.58), 'pouch'],
          [T(0.84), 'under'], [at, 'mag'], [V(0.2), 'away'], [V(0.78), 'away'], [V(0.96), 'grip']];
        P.mag = [[0, 'in'], [T(0.22), 'hand'], [T(0.52), 'hide'], [T(0.56), 'hand'], [at, 'in']];
        beat(T(0.21), 'mag_out');
        beat(V(0.34), 'raise');
      }
      beat(T(0.52), 'pouch');
      beat(at, 'mag_in');
    } else {
      // magazine out (dropped when empty, pulled and stowed when not), a fresh one from the vest pushed home
      // with a tug to check it; empty, the bolt catch slapped or the charging handle pulled and let go
      const after = empty ? (boltCatch ? 'slap' : 'charge') : 'tilt';
      P.w = [[0, 0], [T(0.15), 1], [V(empty ? 0.46 : 0.32), 1], [1, 0]];
      P.pose = [[0, 'tilt'], [V(0.04), 'tilt'], [V(0.14), after], [V(0.3), after], [V(0.46), 'tilt']];
      if (empty) {
        P.hand = [[0, 'grip'], [T(0.12), 'mag'], [T(0.16), 'mag'], [T(0.5), 'pouch'], [T(0.58), 'pouch'], [T(0.86), 'under'], [at, 'mag']];
        P.mag = [[0, 'in'], [T(0.17), 'drop'], [T(0.56), 'hand'], [at, 'in']];
        P.bolt = [[0, 1]];
        if (boltCatch) {
          P.hand.push([V(0.12), 'catch'], [V(0.16), 'catchIn'], [V(0.2), 'catch'], [V(0.46), 'grip']);
          P.bolt.push([V(0.155), 1], [V(0.165), 0]);
          beat(V(0.16), 'bolt_release');
        } else {
          P.hand.push([V(0.12), 'charge'], [V(0.22), 'chargeBack'], [V(0.25), 'chargeBack'], [V(0.5), 'grip']);
          P.charge = [[0, 0], [V(0.12), 0], [V(0.22), 1], [V(0.245), 1], [V(0.27), 0]];
          P.bolt.push([V(0.245), 1], [V(0.27), 0]);
          beat(V(0.17), 'bolt_back');
          beat(V(0.25), 'bolt_release');
        }
        beat(T(0.17), 'mag_out');
        beat(T(0.17) + 0.4 / dur, 'mag_drop');
      } else {
        P.hand = [[0, 'grip'], [T(0.15), 'mag'], [T(0.2), 'mag'], [T(0.34), 'magDown'], [T(0.52), 'pouch'], [T(0.6), 'pouch'], [T(0.86), 'under'],
          [at, 'mag'], [V(0.05), 'tap'], [V(0.1), 'mag'], [V(0.36), 'grip']];
        P.mag = [[0, 'in'], [T(0.2), 'hand'], [T(0.52), 'hide'], [T(0.57), 'hand'], [at, 'in']];
        beat(T(0.19), 'mag_out');
        beat(V(0.4), 'raise');
      }
      beat(T(0.52), 'pouch');
      beat(at, 'mag_in');
    }
    P.beats.sort((x, y) => x[0] - y[0]);
    return P;
  }

  // The places of the support hand, in the gun's space (some move with what they hold).
  function anchor(name, p, q) {
    const g = gun.gripL;
    switch (name) {
      case 'grip': p.copy(g.position); q.copy(g.quaternion); return;
      case 'thumb': p.copy(g.position).add(v1.set(0.0, 0.012, -0.004)); q.copy(g.quaternion); return;
      case 'away':
        // waiting low on the left, under the picture
        invQ.copy(gunQ).invert();
        p.set(AWAY[0], AWAY[1], AWAY[2]).sub(gunPos).applyQuaternion(invQ);
        q.copy(fMagQ);
        return;
      case 'mag': p.copy(fMagP); q.copy(fMagQ); return;
      case 'magDown': p.copy(fMagP).add(v1.set(-0.025, -0.13, 0.05)); q.copy(fMagQ); return;
      case 'under': p.copy(fMagP).add(v1.set(0, -0.075, 0.012)); q.copy(fMagQ); return;
      case 'tap': p.copy(fMagP).add(v1.set(0, 0.01, 0)); q.copy(fMagQ); return;
      case 'pouch':
        // off the bottom of the picture: the vest
        invQ.copy(gunQ).invert();
        p.set(POUCH[0], POUCH[1], POUCH[2]).sub(gunPos).applyQuaternion(invQ);
        q.copy(fMagQ);
        return;
      case 'catch': p.copy(fChargeP); q.copy(fChargeQ); return;
      case 'catchIn': p.copy(fChargeP).add(v1.set(0.012, -0.003, 0)); q.copy(fChargeQ); return;
      case 'charge': p.copy(fChargeP); q.copy(fChargeQ); return;
      case 'chargeBack': p.copy(fChargeP); p.z += chargePull; q.copy(fChargeQ); return;
      case 'slide': p.copy(fChargeP); p.z += boltHold * (gun.boltTravel || 0.04); q.copy(fSlideQ); return;
      case 'slideBack': p.copy(fChargeP); p.z += (gun.boltTravel || 0.04) + 0.008; q.copy(fSlideQ); return;
      case 'cyl': cylPoint(cylMid, p).add(v1.set(-0.036, 0.006, 0.004)); q.copy(fCylQ); return;
      case 'rod': cylPoint(rodTip, p); p.z += gun.ejector.position.z - ejectorRest.z - 0.02; q.copy(fRodQ); return;
      case 'rodIn': cylPoint(rodTip, p); p.z += gun.ejector.position.z - ejectorRest.z - 0.004; q.copy(fRodQ); return;
      case 'loaderBack': cylPoint(cylBack, p); p.z += 0.075; q.copy(fLoaderQ); return;
      case 'loaderIn': cylPoint(cylBack, p); p.z += 0.0175; q.copy(fLoaderQ); return;
      case 'loaderOff': cylPoint(cylBack, p).add(v1.set(-0.04, -0.07, 0.09)); q.copy(fLoaderQ); return;
      default: p.copy(g.position); q.copy(g.quaternion);
    }
  }

  // A point of a revolver's cylinder (gun space, closed) where the crane has it now.
  function cylPoint(at, out) {
    out.copy(at).sub(magRest).applyQuaternion(gun.mag.quaternion).add(magRest);
    return out;
  }

  // A reload stance: the gun's turn and place in the lens's frame.
  function stance(name, p, q) {
    const d = RELOAD_POSES[family][name] || RELOAD_POSES.box.tilt;
    q.setFromEuler(_e.set(d.rot[0], d.rot[1], d.rot[2], 'YXZ'));
    p.copy(wellPos).applyQuaternion(q).negate().add(v1.set(d.at[0] - (bulky ? 0.015 : 0), d.at[1] - (bulky ? 0.03 : 0), d.at[2] - (bulky ? 0.1 : 0)));
  }

  function beatKnock(name) {
    if (name === 'mag_out') { sw.rRoll.v += 70; sw.rLift.v -= 160; }
    else if (name === 'mag_in') { sw.rLift.v += 260; sw.rPitch.v += 40; }
    else if (name === 'bolt_release' || name === 'slide_release') { sw.rPitch.v += 70; sw.rRoll.v -= 45; sw.rLift.v += 120; }
    else if (name === 'bolt_back') sw.rRoll.v += 35;
    else if (name === 'cylinder_open') sw.rRoll.v -= 60;
    else if (name === 'cylinder_close') { sw.rRoll.v += 70; sw.rLift.v += 100; }
    else if (name === 'shell_in') sw.rLift.v += 150;
  }

  // A part let go (the magazine, the speedloader) falls through the lens's frame from where it was.
  function startDrop(i, obj) {
    obj.getWorldPosition(dropP[i]);
    rig.worldToLocal(dropP[i]);
    obj.getWorldQuaternion(dropQ[i]);
    dropV[i].set(-0.25 - rnd() * 0.15, -0.35, 0.15 + rnd() * 0.1);
    dropT[i] = 0;
  }
  function stepDrop(i, obj, dt) {
    dropT[i] += dt;
    const t = dropT[i];
    v2.copy(dropP[i]).addScaledVector(dropV[i], t);
    v2.y -= 4.9 * t * t;
    dropSpin.setFromEuler(_e.set(5 * t, 0, -3 * t, 'XYZ'));
    q2.copy(dropQ[i]).multiply(dropSpin);
    // into the gun's space (the gun is the part's parent)
    invQ.copy(gunQ).invert();
    obj.position.copy(v2).sub(gunPos).applyQuaternion(invQ);
    obj.quaternion.copy(invQ).multiply(q2);
    obj.visible = t < 0.7 && v2.y > -0.7;
  }

  function resetParts() {
    if (!gun) return;
    gun.mag.visible = true;
    gun.mag.position.copy(magRest);
    gun.mag.quaternion.identity();
    if (gun.ejector) gun.ejector.position.copy(ejectorRest);
    if (gun.rounds) gun.rounds.visible = true;
    if (gun.loader) gun.loader.visible = false;
    if (gun.loaderRounds) gun.loaderRounds.visible = true;
    dropT[0] = dropT[1] = -1;
  }

  // seconds: the reload's length; o: { at: share of it when the rounds go in, empty: the gun was empty }.
  // Returns its beats: [[seconds, name], ...] (names for audio.foley).
  function reload(seconds, o) {
    if (!gun) return [];
    settle();
    reloadT = 0;
    reloadDur = Math.max(0.4, seconds || 2);
    reloadEmpty = !!(o && o.empty);
    const at = clamp(o && Number.isFinite(o.at) ? o.at : 0.45, 0.2, 0.85);
    plan = planReload(at, reloadEmpty);
    beatNext = 0;
    resetParts();
    const out = [];
    for (const b of plan.beats) out.push([b[0] * reloadDur, b[1]]);
    return out;
  }

  // A hand round an upright grip can turn about it: it does, toward where its arm comes from.
  function easeWrist() {
    if (handR[0] >= 0.02) return;
    const near = 1 - clamp(handP.distanceTo(gun.gripL.position) / 0.03, 0, 1);
    if (near <= 0) return;
    v1.copy(handP).applyQuaternion(gunQ).add(gunPos);
    v2.set(SHOULDERS[0].x, SHOULDERS[0].y - 0.2, SHOULDERS[0].z).sub(v1).applyQuaternion(invQ.copy(gunQ).invert()).applyQuaternion(q1.copy(handQ).invert());
    const a = clamp(Math.atan2(v2.x, v2.z) * 0.8, -0.9, 0.9) * near;
    handQ.multiply(q1.setFromAxisAngle(v1.set(0, 1, 0), a));
  }

  function stopReload() {
    if (plan) settle();
    reloadT = -1;
    plan = null;
    boltHold = 0;
    resetParts();
  }

  function swap(seconds, weaponId, parts, skin) {
    if (swapT >= 0) settle();        // changed again before the last change was done: from where the gun is
    swapT = 0;
    swapDur = Math.max(0.2, seconds || 0.6);
    swapTo = weaponId ? [weaponId, parts, skin] : null;
  }

  // The reload at progress p, once the gun's place is final: the support hand, the magazine, the bolt or
  // slide, a revolver's moving parts. Returns how far the charging handle is drawn back (metres).
  function reloadParts(p, dt) {
    const P = plan;
    while (beatNext < P.beats.length && p >= P.beats[beatNext][0]) beatKnock(P.beats[beatNext++][1]);
    if (P.crane) {
      gun.mag.rotation.set(0, 0, 1.7 * numAt(P.crane, p));
      gun.ejector.position.copy(ejectorRest);
      gun.ejector.position.z += 0.024 * numAt(P.rod, p);
    }
    keyAt(P.hand, p);
    const a = kk.a;
    const b = kk.b;
    const e = kk.e;
    leftPose(a, b, e);
    anchor(a, pA, qA);
    anchor(b, pB, qB);
    handP.lerpVectors(pA, pB, e);
    handQ.slerpQuaternions(qA, qB, e);
    boltHold = numAt(P.bolt, p);
    if (P.mag) {
      const ms = stateAt(P.mag, p);
      if (ms === 'drop') {
        if (dropT[0] < 0) startDrop(0, gun.mag);
        stepDrop(0, gun.mag, dt);
      } else {
        dropT[0] = -1;
        gun.mag.visible = ms !== 'hide';
        gun.mag.quaternion.identity();
        gun.mag.position.copy(magRest);
        if (ms === 'hand' || ms === 'hide') gun.mag.position.add(handP).sub(fMagP);
      }
    }
    if (P.rounds) gun.rounds.visible = stateAt(P.rounds, p) === 'in';
    if (P.loader && gun.loader) {
      const ls = stateAt(P.loader, p);
      if (gun.loaderRounds) gun.loaderRounds.visible = stateAt(P.lrounds, p) === 'in';
      if (ls === 'drop') {
        if (dropT[1] < 0) startDrop(1, gun.loader);
        stepDrop(1, gun.loader, dt);
      } else {
        dropT[1] = -1;
        gun.loader.visible = ls !== 'hide';
        gun.loader.quaternion.copy(gun.mag.quaternion);
        if (ls === 'in') cylPoint(cylBack, gun.loader.position).add(v1.set(0, 0, -0.004));
        else gun.loader.position.copy(handP).add(v1.set(0, 0, -0.0175));
      }
    }
    return numAt(P.charge, p) * chargePull;
  }

  function update(dtIn, s) {
    const dt = clamp(dtIn || 0, 0, 0.1);
    if (!gun) return;
    noiseTime = s.time !== undefined ? s.time : noiseTime + dt;
    // the switch, at the bottom of its way, before anything of this frame is placed
    if (swapTo && swapT >= 0 && swapT + dt / swapDur >= 0.45) {
      const to = swapTo;
      swapTo = null;
      setWeapon(to[0], to[1], to[2]);
      settleT = -1;
    }

    // ---- the aim, as fast as the hands bring a gun up and no faster
    const aimWanted = clamp01(+s.aim || 0);
    aimBlend = clamp01(soft(aimS1, aimWanted, 6.4 / (aimWanted > aimS1.x ? AIM_TIME : AIM_LOWER_TIME), dt));
    // the carry follows s.sprint (already timed by the weapon system)
    sprintA = clamp01(soft(sprintS, clamp01(+s.sprint || 0), 26, dt));
    slideA = clamp01(soft(slideS, s.slide ? 1 : 0, s.slide ? 20 : 12, dt));
    crouchA = clamp01(soft(crouchS, clamp01(+s.crouch || 0), 22, dt));
    groundA += ((s.onGround === false ? 0 : 1) - groundA) * ease(14, dt);
    const hip = 1 - aimBlend;

    // ---- how the look turned this frame (degrees; yaw to the right, pitch up)
    let tX = -(s.lookDX || 0) * R2D;
    let tY = (s.lookDY || 0) * R2D;
    if (Math.abs(tX) > 60 || Math.abs(tY) > 60) {
      tX = 0;
      tY = 0;
      lead.X = lead.Y = leadVel.X = leadVel.Y = 0;
    }
    const speed = (s.moveSpeed || 0) * 100;
    const vRight = clamp((s.strafe || 0) * 100, -speed, speed);
    const vFwd = Math.sqrt(Math.max(0, speed * speed - vRight * vRight));
    if (dt > 0) {
      accelX += ((vFwd - fwdPrev) / dt - accelX) * ease(8, dt);
      stanceV += ((crouchA - crouchPrev) * 58 / dt - stanceV) * ease(12, dt);
    }
    fwdPrev = vFwd;
    crouchPrev = crouchA;
    // up and down: told, or guessed from leaving and meeting the ground
    const onGround = s.onGround !== false;
    if (s.velY !== undefined) velY = s.velY * 100;
    else if (onGround) velY = 0;
    else {
      if (wasGround) velY = 300;
      velY -= 1470 * dt;
    }
    // a landing: the gun dips with the arms and nods, as hard as the fall was fast (the body's own speed is
    // already 0 on the landing frame, so the last speed in the air is kept)
    if (!onGround) airVel = velY;
    if (onGround && !wasGround) {
      const hit = clamp(-airVel / 100, 0, 9);
      sw.dip.v -= (12 + hit * 10) * lerp(1, 0.5, aimBlend);
      sw.kickP.v -= (10 + hit * 9) * lerp(1, 0.4, aimBlend);
      airVel = 0;
    }
    wasGround = onGround;

    // ---- sway (docs/spec/camera.md 11.2)
    const run = Math.max(RUN_REF, 1);
    const knee = lerp(SWAY_RATE_KNEE[0], SWAY_RATE_KNEE[1], aimBlend);
    const power = lerp(SWAY_RATE_POWER[0], SWAY_RATE_POWER[1], aimBlend);
    const turnYaw = rateCurve(aimRate.X, knee, power);
    const turnPitch = rateCurve(aimRate.Y, knee, power);
    const moveCurve = lerp(1, Math.pow(clamp(speed / WALK_REF, 0, 2), 1.8), aimBlend);
    const side = clamp(vRight / run, -1, 1) * moveCurve;
    const idleScale = lerp(1, 0.08, aimBlend);
    // the gun's weight: it trails a turn (rotation and a little shift the other way) and swings past on a stop;
    // strafing tilts it toward the side it moves to and drags it behind
    spring(sw.roll, clamp(turnYaw * 0.08, -16, 16) - side * 10, 9, 0.45, dt);
    spring(sw.yaw, clamp(turnYaw * 0.045, -10, 10), 9, 0.45, dt);
    spring(sw.pitch, clamp(turnPitch * 0.032, -9, 9) - clamp(accelX / 1000 * 2, -4, 4) * moveCurve, 9, 0.45, dt);
    spring(sw.right, -side * 3.6 - clamp(turnYaw * 0.014, -2.5, 2.5), 8, 0.55, dt);
    spring(sw.up, clamp(-velY / 100 * 1.1, -6, 6) + clamp(stanceV * 0.03, -5, 5) - clamp(turnPitch * 0.01, -2, 2), 8, 0.55, dt);
    spring(sw.fwd, clamp(-accelX / 1000, -1.5, 1.5) * moveCurve, 8, 0.8, dt);
    // shot kick: a hard shove and a quick, damped return (the class sets the size, the springs the feel)
    spring(sw.kickP, 0, 16, 0.52, dt);
    spring(sw.kickB, 0, 21, 0.62, dt);
    spring(sw.kickU, 0, 17, 0.6, dt);
    spring(sw.kickR, 0, 14, 0.5, dt);
    spring(sw.kickY, 0, 14, 0.55, dt);
    spring(sw.bump, 0, 16, 0.5, dt);
    spring(sw.dip, 0, 11, 0.5, dt);

    // the aim's turn rate, for the next frame's sway, and the lead of the gun over the picture
    if (dt > 0) {
      const kr = ease(16, dt);
      aimRate.X += (tX / dt - aimRate.X) * kr;
      aimRate.Y += (tY / dt - aimRate.Y) * kr;
    }
    if (s.leadX !== undefined) {
      lead.X = s.leadX;
      lead.Y = s.leadY || 0;
    } else {
      const direct = lerp(lerp(0.72, 0.62, sprintA), 0.84, aimBlend);
      const rate = Math.hypot(aimRate.X, aimRate.Y);
      const share = Math.min(Math.pow(Math.min(rate / Math.max(knee, 1), 4), Math.max(power - 1, 0)), 1);
      lead.X += tX * (1 - direct) * share;
      lead.Y += tY * (1 - direct) * share;
      const omega = lerp(10, 13, aimBlend);
      leadS.x = lead.X; leadS.v = leadVel.X;
      spring(leadS, 0, omega, 1, dt);
      lead.X = leadS.x; leadVel.X = leadS.v;
      leadS.x = lead.Y; leadS.v = leadVel.Y;
      spring(leadS, 0, omega, 1, dt);
      lead.Y = leadS.x; leadVel.Y = leadS.v;
      const limX = lerp(8, 3, aimBlend);
      const limY = lerp(5.5, 2.2, aimBlend);
      const over = Math.hypot(lead.X / limX, lead.Y / limY);
      if (over > 1) {
        lead.X /= over; lead.Y /= over;
        leadVel.X *= 0.5; leadVel.Y *= 0.5;
      }
    }

    // ---- steps, breath, wander
    const pace = Math.max(0, soft(speedS, speed, 14, dt));        // the bob grows and dies with the steps, never at once
    const moveAlpha = clamp01(pace / WALK_REF) * groundA;
    const runAlpha = clamp01((pace - WALK_REF) / (RUN_REF - WALK_REF));
    if (s.stepPhase !== undefined) stepPhase = s.stepPhase;
    else stepPhase += PI * lerp(1.9, 2.9, runAlpha) * dt * (speed > 20 && onGround ? 1 : 0);
    exertion = clamp01(exertion + (sprintA > 0.5 ? 0.12 : -0.06) * dt);
    breathPhase += 2 * PI * lerp(0.22, 0.6, exertion) * dt;
    const amp = moveAlpha * moveCurve * lerp(1, 0.65, crouchA) * (1 - 0.85 * sprintA);
    const bobRight = lerp(1.4, 2.8, runAlpha) * amp * Math.sin(stepPhase - 0.5);
    const bobUp = -lerp(1.6, 3.2, runAlpha) * amp * Math.cos(2 * stepPhase - 0.7);
    const bobCant = lerp(2, 4, runAlpha) * amp * Math.sin(stepPhase - 0.4);
    const wander = 0.85 * idleScale * (1 + 0.6 * moveAlpha);
    const breathUp = Math.sin(breathPhase - 0.4) * lerp(0.45, 1.3, exertion) * idleScale;
    const extra = clamp01(+s.kick || 0);
    const turnPitchDeg = sw.pitch.x + noise(22, 0.31) * wander + sw.kickP.x + sw.bump.x + extra * 1.6;
    const turnYawDeg = sw.yaw.x + noise(21, 0.37) * wander + sw.kickY.x;
    const turnRollDeg = sw.roll.x + bobCant + noise(23, 0.27) * wander * 1.6 + sw.kickR.x + slideA * 14 * hip;
    const shiftX = sw.fwd.x - clamp(sw.kickB.x, -2, KICK_BACK_MAX) - extra * 1.0;
    const shiftY = sw.right.x + bobRight - slideA * 1.5 * hip;
    const shiftZ = sw.up.x + bobUp + breathUp + sw.kickU.x * 0.6 + sw.dip.x - slideA * 2.2 * hip;

    // ---- the pose about the sight (docs/spec/camera.md 12.2)
    const aimReach = gun && gun.sight.userData.scope ? 0 : Math.max(REACH[1], AIM_EYE_RELIEF - forward * 100);   // a scope is looked into from close by
    const right = lerp(HIP_SIGHT[0], 0, aimBlend) + CROUCH_SIGHT[0] * crouchA * hip + shiftY;
    const down = lerp(hold === 'pistol' ? HIP_PISTOL : HIP_SIGHT[1], 0, aimBlend) + CROUCH_SIGHT[1] * crouchA * hip - shiftZ;
    // from the hip a scope is held out like any other sight; at the eye its kick hardly nears the glass
    const scoped = gun && gun.sight.userData.scope;
    const out = scoped ? AIM_EYE_RELIEF - forward * 100 : 0;
    const fwdCm = forward * 100 + out * (1 - aimBlend);
    const dX = lerp(REACH[0] + out, aimReach, aimBlend) + shiftX * (scoped ? 1 - 0.65 * aimBlend : 1);
    const dY = fwdCm * tanDeg(right) / GAIN;
    const dZ = -fwdCm * tanDeg(down) / GAIN;
    ueQuat(gunQ, turnPitchDeg / GAIN, turnYawDeg / GAIN, turnRollDeg);
    // the aimed pose: the sight on the axis, `forward` out, the barrel along the axis; turned about the sight
    pivot.set(0, 0, -forward);
    gunPos.copy(sightPos).negate().applyQuaternion(gunQ).add(pivot);
    gunPos.x += dY / 100;
    gunPos.y += dZ / 100;
    gunPos.z -= dX / 100;
    // the sprint carry: the gun let down to the bottom of the picture, turned in across the body, muzzle low
    // and canted, about the firing hand (not the sight), which sinks with it; it rides the stride, a bounce
    // on every footfall and a swing across with every other
    const carry = smooth01(sprintA) * hip * (1 - slideA);
    if (carry > 0.001) {
      const C = SPRINT_CARRY[hold] || SPRINT_CARRY.rifle;
      const k = carry * groundA;
      const step = 0.5 - 0.5 * Math.cos(2 * stepPhase - 0.7);
      q1.setFromEuler(_e.set(C.rot[0] + SPRINT_BOB.nod * k * (step - 0.5), C.rot[1], C.rot[2] + SPRINT_BOB.roll * k * Math.sin(stepPhase - 0.4), 'YXZ'));
      v1.copy(gun.gripR.position).applyQuaternion(q1).negate()
        .add(v2.set(C.at[0] + SPRINT_BOB.side * k * Math.sin(stepPhase - 0.5), C.at[1] - SPRINT_BOB.up * k * step, C.at[2]));
      gunPos.lerp(v1, carry);
      gunQ.slerp(q1, carry);
    }

    // ---- reload and swap move the whole gun
    let p = -1;
    reloadW = 0;
    if ((s.reloadT || 0) > 0 && plan) {
      // driven from outside: the progress as given
      p = clamp01(s.reloadT);
      reloadSeen = p;
    } else {
      reloadSeen = 0;
      if (reloadT >= 0) {
        reloadT += dt / reloadDur;
        if (reloadT >= 1) stopReload();
        else p = reloadT;
      }
    }
    if (p >= 0 && plan) {
      // The gun goes into the family's stances (each low in the picture, the well toward the support hand)
      // and back; the aim line is never crossed (the guard after the lead's turn below makes sure of it).
      const w = numAt(plan.w, p);
      reloadW = w;
      keyAt(plan.pose, p);
      const e = kk.e;
      stance(kk.b, pB, qB);
      stance(kk.a, poseP, poseQ);
      poseP.lerp(pB, e);
      poseQ.slerp(qB, e);
      gunPos.lerp(poseP, w);
      gunQ.slerp(poseQ, w);
    }
    // the knocks of a reload (a magazine torn out or seated, a bolt let go), about the well
    spring(sw.rRoll, 0, 13, 0.42, dt);
    spring(sw.rPitch, 0, 14, 0.45, dt);
    spring(sw.rLift, 0, 15, 0.5, dt);
    if (Math.abs(sw.rRoll.x) + Math.abs(sw.rPitch.x) + Math.abs(sw.rLift.x) > 1e-4) {
      q1.setFromEuler(_e.set(sw.rPitch.x * D2R, 0, -sw.rRoll.x * D2R, 'YXZ'));
      v1.copy(wellPos).applyQuaternion(gunQ).add(gunPos);
      gunPos.sub(v1).applyQuaternion(q1).add(v1);
      gunQ.premultiply(q1);
      gunPos.y += sw.rLift.x / 1000;
    }
    if (swapT >= 0) {
      // away: muzzle drops and the gun rolls out under the picture (eased in); the new one comes up quicker,
      // settling with a small overshoot
      swapT += dt / swapDur;
      const t = clamp01(swapT);
      let w;
      let roll;
      if (t < 0.45) {
        const u = t / 0.45;
        w = u * u * (2.2 - 1.2 * u);
        roll = 0.55 * w;
      } else {
        const u = (t - 0.45) / 0.55;
        const c = 1.25;
        const back = 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2);
        w = 1 - back;
        roll = 0.55 * Math.max(w, 0);
      }
      q1.setFromEuler(_e.set(-0.85 * w, 0.3 * w, roll, 'YXZ'));
      gunPos.y -= 0.3 * w;
      gunPos.z += 0.06 * w;
      gunQ.premultiply(q1);
      if (swapT >= 1) swapT = -1;
    }
    // back into the picture after it was put away (a climb, a roll): up from below, quick and eased out
    const away = clamp01(soft(awayS, awayTo, awayTo ? 24 : 16, dt));
    if (away > 0) {
      q1.setFromEuler(_e.set(-0.6 * away, 0.2 * away, 0.35 * away, 'YXZ'));
      gunPos.y -= 0.3 * away;
      gunQ.premultiply(q1);
    }
    if (!visible && away > 0.97) rig.visible = false;
    // a pose broken off flows into this one
    let left = 0;
    v1.copy(gun.gripR.position).applyQuaternion(gunQ).add(gunPos);
    if (settleT >= 0) {
      if (settleNew) {
        offGrip.subVectors(lastGrip, v1);
        offQ.copy(gunQ).invert().premultiply(lastQ);
      }
      settleT += dt / SETTLE;
      const u = clamp01(settleT);
      left = settleNew ? 1 : 1 - u * u * u * (u * (6 * u - 15) + 10);
      gunQ.premultiply(q1.slerpQuaternions(NOTURN, offQ, left));
      gunPos.copy(gun.gripR.position).applyQuaternion(gunQ).negate().add(v1).addScaledVector(offGrip, left);
      v1.copy(gun.gripR.position).applyQuaternion(gunQ).add(gunPos);
      if (settleT >= 1) settleT = -1;
    }
    lastGrip.copy(v1);
    lastQ.copy(gunQ);

    // ---- the rig's turn: the gun shows the aim's lead over the picture and keeps part of the roll back
    const leadK = lerp(1.2, 1, aimBlend) / GAIN;
    const lean = clamp(s.lean || 0, -1, 1);
    ueQuat(q1, lead.Y * leadK, lead.X * leadK, -(1 - WEAPON_ROLL_FOLLOW) * LEAN_ANGLE * lean);
    gunPos.applyQuaternion(q1);
    gunQ.premultiply(q1);
    if (reloadW > 0 || carry > 0.001) {
      // the ceilings: in a reload the gun's top, sight and muzzle stay under the aim line by RELOAD_CEILING
      // degrees, a carried gun under SPRINT_CEILING (nothing of it near the centre of the picture); a
      // function of the pose alone, so it moves as smoothly as the pose does
      const limR = Math.tan(RELOAD_CEILING * D2R) / GAIN;
      const limS = Math.tan(SPRINT_CEILING * D2R) / GAIN;
      let overR = 0;
      let overS = 0;
      for (let i = 0; i < topCount; i++) {
        v1.copy(tops[i]).applyQuaternion(gunQ).add(gunPos);
        const depth = Math.max(-v1.z, 0.05);
        overR = Math.max(overR, v1.y + limR * depth);
        // what is beside or behind the lens is not in the picture
        if (-v1.z > 0.12) overS = Math.max(overS, v1.y + limS * depth);
      }
      gunPos.y -= Math.max(overR * reloadW, overS * carry, 0);
    }
    gun.root.position.copy(gunPos);
    gun.root.quaternion.copy(gunQ);

    // ---- the action
    let chargeBack = 0;
    if (p >= 0 && plan) chargeBack = reloadParts(p, dt);
    else {
      boltHold = 0;
      handP.copy(gun.gripL.position);
      handQ.copy(gun.gripL.quaternion);
      // a sprint with a sidearm: the left hand lets go and swings below the picture
      const free = hold === 'pistol' ? carry : 0;
      if (free > 0.001) {
        invQ.copy(gunQ).invert();
        v1.set(RUN_LEFT[0], RUN_LEFT[1] + 0.03 * Math.sin(stepPhase), RUN_LEFT[2] - 0.05 * Math.sin(stepPhase)).sub(gunPos).applyQuaternion(invQ);
        handP.lerp(v1, free);
        setFingers(mixPose(poseNow, poseFor(keys.grip), poseOf('open'), smooth01(Math.min(1, free * 2))));
        heldKey = '';
      } else if (heldKey !== keys.grip) {
        setFingers(poseFor(keys.grip));
        heldKey = keys.grip;
      }
    }
    if (p >= 0 && plan) heldKey = '';
    easeWrist();
    if (left > 0) {
      if (settleNew) {
        offHandP.subVectors(lastHandP, handP);
        offHandQ.copy(handQ).invert().premultiply(lastHandQ);
        offMag.subVectors(lastMag, magRest);
      }
      handP.addScaledVector(offHandP, left);
      handQ.premultiply(q1.slerpQuaternions(NOTURN, offHandQ, left));
      if (!plan) gun.mag.position.copy(magRest).addScaledVector(offMag, left);
      const to = fingers;
      hands[0].setPose(mixPose(fingersNow, to, fingersFrom, left));
      heldKey = '';
    } else if (!plan) gun.mag.position.copy(magRest);
    settleNew = false;
    lastHandP.copy(handP);
    lastHandQ.copy(handQ);
    drawn = true;
    // a revolver's cylinder turns on a chamber a round
    if (gun.cylinder) {
      const turn = Math.min(cylTurn, dt * 16);
      cylTurn -= turn;
      cylAt = (cylAt + turn) % (PI * 2);
      gun.cylinder.rotation.z = cylAt;
    }
    hands[0].root.position.copy(handP);
    hands[0].root.quaternion.copy(handQ);
    // the trigger finger works the trigger with every round
    if (hands[1].bones) {
      const pull = Math.max(0, boltT) * 0.16;
      const rest = poseFor(keys.right);
      hands[1].bones[3].quaternion.copy(rest.q[1]).multiply(q1.setFromAxisAngle(v1.set(0, 1, 0), pull));
    }
    boltT = Math.max(0, boltT - dt / 0.075);
    const cyc = boltT > 0.6 ? (1 - boltT) / 0.4 : boltT / 0.6;
    const travel = gun.boltTravel || 0.04;
    gun.charge.position.copy(chargeRest);
    gun.charge.position.z += chargeBack;
    if (gun.bolt === gun.charge) gun.bolt.position.z += cyc * travel;
    else {
      gun.bolt.position.copy(boltRest);
      gun.bolt.position.z += Math.max(cyc * travel, chargeBack * (travel / (gun.chargeTravel || travel)), boltHold * travel);
    }

    // ---- arms: shoulders beside the lens, wrists where the hands are
    for (let i = 0; i < 2; i++) {
      const sgn = i ? 1 : -1;
      const hr = hands[i].root;
      hands[i].wrist(target).applyQuaternion(hr.quaternion).add(hr.position).applyQuaternion(gunQ).add(gunPos);
      shoulder.copy(SHOULDERS[i]);
      shoulder.y -= 0.03 * crouchA;
      // the shoulder comes forward as far as the reach asks: it is out of the picture
      const reach = (UPPER + FORE) * 0.97;
      const d = shoulder.distanceTo(target);
      if (d > reach) shoulder.addScaledVector(v1.subVectors(target, shoulder).normalize(), d - reach);
      solveArm(shoulder, target, UPPER, FORE, POLES[i], q1, q2, elbow, wrist);
      const a = arms[i];
      // a wrist bends only so far: past that the forearm comes round with the hand (the shoulder is out of the picture)
      v1.set(0, 0, 1).applyQuaternion(hr.quaternion).applyQuaternion(gunQ);
      v2.subVectors(elbow, target).normalize();
      const bent = v1.angleTo(v2);
      if (bent > WRIST_MOST) {
        v3.crossVectors(v2, v1);
        if (v3.lengthSq() > 1e-8) {
          v2.applyAxisAngle(v3.normalize(), bent - WRIST_MOST);
          elbow.copy(target).addScaledVector(v2, FORE);
          // never up in front of the lens: the elbow stays low and on its own side
          elbow.y = Math.min(elbow.y, ELBOW_LOW);
          elbow.x = sgn < 0 ? Math.min(elbow.x, -ELBOW_OUT) : Math.max(elbow.x, ELBOW_OUT);
          v2.subVectors(elbow, target).normalize();
          elbow.copy(target).addScaledVector(v2, FORE);
          q2.setFromUnitVectors(v1.set(0, 1, 0), v2);
          v2.subVectors(shoulder, elbow).normalize();
          shoulder.copy(elbow).addScaledVector(v2, UPPER);
          q1.setFromUnitVectors(v1.set(0, 1, 0), v2);
        }
      }
      a.upper.position.copy(shoulder);
      a.upper.quaternion.copy(q1);
      a.fore.position.copy(elbow);
      a.fore.quaternion.copy(q2);
      // the glove's wrist bends toward the forearm
      v2.set(0, 1, 0).applyQuaternion(q2).applyQuaternion(invQ.copy(gunQ).multiply(hr.quaternion).invert());
      hands[i].setFore(v2);
    }
  }

  // A point of the first-person scene, as the point of the world scene that shows in the same place.
  function toWorld(v, out) {
    const wc = engine.camera;
    const kx = Math.tan(wc.fov * D2R / 2) / Math.tan(cam.fov * D2R / 2);
    out.copy(v).applyMatrix4(cam.matrixWorldInverse);
    out.x *= kx;
    out.y *= kx;
    return out.applyMatrix4(wc.matrixWorld);
  }

  // Where a round goes, as the picture shows it: aimed, through the dot on the sight's glass (the dot moves with the
  // kick, and the round with it); from the hip, along the middle of the lens (the dot on the screen). In between, blended.
  // A world direction, unit length. (The camera as last drawn: a frame old at most.)
  const aimS = new THREE.Vector3();
  const aimF = new THREE.Vector3();
  function aimWorld(out) {
    const o = out || new THREE.Vector3();
    const wc = engine.camera;
    wc.updateMatrixWorld();
    const camPos = v2.setFromMatrixPosition(wc.matrixWorld);
    o.set(0, 0, -1).transformDirection(wc.matrixWorld);
    if (!gun || aimBlend <= 0.001) return o;
    // the dot is drawn on the sight's glass, at the sight point: the round goes through the place on the screen where
    // that point shows (as the gun kicks it moves up and back and turns; the line of the barrel would part from it)
    rig.updateMatrixWorld(true);
    gun.sight.getWorldPosition(aimS);
    toWorld(aimS, aimF).sub(camPos).normalize();
    return o.lerp(aimF, aimBlend).normalize();
  }

  function muzzleWorld(out) {
    const o = out || new THREE.Vector3();
    if (!gun) return o.setFromMatrixPosition(engine.camera.matrixWorld);
    rig.updateMatrixWorld(true);
    return toWorld(gun.muzzle.getWorldPosition(v1), o);
  }

  // dump: a revolver's cases thrown out of its open cylinder (they fall, a little spread) instead of a case
  // flung out of the port to the right
  function ejectWorld(outPos, outVel, dump) {
    if (!gun) return outPos;
    rig.updateMatrixWorld(true);
    toWorld(gun.eject.getWorldPosition(v1), outPos);
    if (outVel && dump) {
      outVel.set((rnd() - 0.5) * 0.8, -1.2 - rnd() * 0.6, 0.4 + rnd() * 0.5).transformDirection(engine.camera.matrixWorld).multiplyScalar(1.5 + rnd());
    } else if (outVel) {
      // out to the right, up and a little back, in the camera's frame
      outVel.set(1.6 + rnd() * 0.9, 1.5 + rnd() * 0.8, 0.5 + rnd() * 0.6).applyQuaternion(gunQ).transformDirection(engine.camera.matrixWorld).multiplyScalar(2.2 + rnd() * 0.8);
    }
    return outPos;
  }

  // Shown again after a short time away (a climb, a roll), the gun is raised into the picture; after a
  // spawn or anything long it is simply there, in its hold.
  let hiddenAt = 0;
  // soft: put away by the body that holds it (it goes down out of the picture first), not by a change of screen.
  function setVisible(on, soft) {
    on = !!on;
    if (on && !visible) {
      const away = (performance.now() - hiddenAt) / 1000;
      if (!gun || away >= 2.5) { awayS.x = awayS.v = 0; drawn = false; settleT = -1; }
      awayTo = 0;
      rig.visible = true;
    } else if (!on && visible) {
      hiddenAt = performance.now();
      awayTo = 1;
      if (!soft) { awayS.x = 1; awayS.v = 0; }
    }
    visible = on;
    if (!on && !soft) rig.visible = false;
  }

  function setTeam(t) {
    team = t === 1 ? 1 : 0;
    buildArms();
    if (gun) setWeapon(gun.weaponId, lastParts, lastSkin);
  }

  // for dev/grips.js: what each hand holds on this gun, where, and where its thumb would lie
  function holds() {
    const out = [];
    const R = [gun.gripL, gun.gripR];
    const pistol = hold === 'pistol';
    out.push({ key: keys.right, left: false, p: R[1].position, q: R[1].quaternion, thumb: [-0.026, 0.044, 0.0], tip: [-0.003, 0.0365, -0.0655], z: [0.004, 0.032], ys: info.model === 'tsr9' || info.model === 'kestrel' ? [-0.012, -0.018, -0.024] : [0, -0.006, -0.012], turns: [12, 24, 36] });
    const upright = keys.grip.endsWith('vertical') || keys.grip.endsWith('stubby') || info.model === 'kestrel';
    out.push({ key: keys.grip, left: true, p: R[0].position, q: R[0].quaternion, cup: pistol, ys: info.model === 'tsr9' && !upright ? [-0.03] : [0], z: pistol ? [0, 0.016] : upright ? [0, 0.024] : info.model === 'tsr9' ? [-0.032, -0.012] : [-0.02, -0.012], thumb: pistol ? [0.026, 0.054, -0.034] : upright ? [-0.024, 0.044, -0.014] : info.model === 'tsr9' ? [-0.016, 0.072, 0.030] : [-0.006, 0.088, 0.018] });
    const at = (name, key, only, thumb, more) => {
      const a = { p: new THREE.Vector3(), q: new THREE.Quaternion() };
      anchor(name, a.p, a.q);
      out.push(Object.assign({ key, left: true, p: a.p, q: a.q, only, thumb }, more));
    };
    if (family === 'revolver') {
      at('cyl', keys.cyl, [gun.mag], [-0.02, 0.04, -0.01]);
      at('loaderIn', keys.loader, [gun.loader], [-0.018, 0.04, -0.01]);
    } else {
      at('mag', keys.mag, [gun.mag], [-0.02, 0.040, -0.006]);
      if (family === 'box' && chargePull > 0) at('charge', keys.charge, [gun.charge], [-0.012, 0.034, -0.02]);
    }
    for (const o of out) o.gun = gun;
    return out;
  }

  function dispose() {
    clearGun();
    for (const a of arms) dropArm(a);
    engine.vmScene.remove(rig);
  }

  return {
    setWeapon,
    update,
    fire,
    reload,
    stopReload,
    swap,
    setVisible,
    muzzleWorld,
    aimWorld,
    ejectWorld,
    setTeam,
    holds,
    get hands() { return hands; },
    dispose,
    get sightAlign() { return aimBlend; },
    // how much the world is magnified now: a scope's, coming in over the last of the way up to the eye
    get zoom() {
      const z = gun && gun.sight.userData.zoom;
      if (!z) return 1;
      const t = Math.min(Math.max((aimBlend - 0.62) / 0.36, 0), 1);
      return 1 + (z - 1) * t * t * (3 - 2 * t);
    },
    get reloadWeight() { return reloadW; },
    get carry() { return sprintA; },
    get kind() { return kind; },
    get gun() { return gun; },
    get triangles() { return Math.round(triangles); },
  };
}
