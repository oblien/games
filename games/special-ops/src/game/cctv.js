// cctv.js: the surveillance cameras of a map, and the drop-in from above into the body.
// Numbers: docs/spec/deploy_cctv_menu.md sections 5 (cameras) and 13 (drop-in).
//
// Exports
//   createCctv(def) -> cctv         def: a map definition (mapkit.js); def.cams: [{ p, yaw, pitch, fov, sweep, name }]
//     cctv.count                    how many cameras the map has
//     cctv.index                    the one in use (read; change it with set, next, prev)
//     cctv.set(i), next(), prev()   switch (wraps round); cctv.cut is true until the next update
//     cctv.name() -> 'CAM 03'       the name of the one in use
//     cctv.update(dt, camera, time) aims a three.js camera (position, quaternion, fov): from the camera in use,
//                                   or along the drop while one runs. time: seconds, any clock that keeps
//                                   running (the sweep is a function of it); left out, dt is added up.
//     cctv.lookAt(target | null)    optional: follow somebody instead of sweeping, as the original's director
//                                   does at a mount: target { x, y, z (the chest), vx, vy, vz (optional) } is
//                                   read every update; the look eases after it and the lens zooms softly.
//                                   null goes back to the sweep. target.frame: metres kept above and below them;
//                                   target.narrow: the narrowest lens, degrees across.
//     cctv.startDrop(spawn, eyeHeight, fovH)
//                                   spawn { x, y, z, yaw }: the body's feet and facing; eyeHeight: the body's
//                                   eye above its feet (default 1.55); fovH: the body camera's field of view
//                                   across (default 120). Three seconds from 30 m over the body, looking
//                                   straight down with the top of the picture the way the body faces, into
//                                   the body camera's rest pose (bodycam.js bodycamRest): the last picture of
//                                   the drop and the first picture of a body camera reset there are the same.
//     cctv.dropping, cctv.dropT     a drop is running; seconds into it
//     cctv.fade                     0..1: how black the picture should be (the drop comes out of black)
//     cctv.fovH                     the field of view across at 16:9, degrees, as last set
//     cctv.onDropEnd(fn) -> off()   fn() once the drop has arrived (after its last pose was set)
//     cctv.cancelDrop()             stops a drop without calling anybody
//
// A camera hangs where the map put it (0.45 m off its wall, 7 to 9 m up), looks along the wall's facing
// (yaw) and down (pitch), and pans slowly across `sweep` radians to either side with a short rest at each
// end. The original's cameras do not sweep: one director cuts between the mounts and follows a fighter
// (section 5.4). Here the player switches cameras, so each one sweeps its own ground; lookAt() gives the
// original's follow for whoever wants it.

import { EYE_H } from '../sim/const.js';
import { bodycamRest } from './bodycam.js';

const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;
const FOV_ASPECT = 16 / 9;                 // section 0.3: source angles are across a 16:9 picture

// ---- the sweep (ours: the map format's `sweep`; see the note above) -----------------------------------------
const PAN_SPEED = 0.1;                     // radians a second: about 6 degrees, a slow turn
const PAN_REST = 1.5;                      // seconds held at each end
const PAN_STAGGER = 0.37;                  // share of a cycle each camera is ahead of the one before it
const NO_CAM = { p: [0, 9, 0], yaw: 0, pitch: -12 * D2R, fov: 55, sweep: 0, name: 'CAM 01' };   // Deploy.cpp:764-765

// ---- following (section 5.4, 5.7; Deploy.cpp:1066-1097) -----------------------------------------------------------
const FOLLOW_LEAD = 0.2;                   // seconds ahead of their way (Deploy.cpp:1070)
const FOLLOW_FRAME = 3.3;                  // metres of world kept above and below them (Deploy.cpp:1076)
const FOLLOW_FOV = [24, 80];               // Deploy.cpp:1088
const FOLLOW_FOV_SPEED = 1.6;              // Deploy.cpp:1088
const FOLLOW_LOOK_SPEED = 3.6;             // Deploy.cpp:1091
const CUT_FRAME = 6.2;                     // Deploy.cpp:918: fov at a cut = 2 atan(6.2 m / distance) ...
const CUT_FOV = [30, 82];                  // ... inside this

// ---- the drop-in (section 13.2; Deploy.cpp:64-77, 693-710) ------------------------------------------------------
const DROP_SECONDS = 3;                    // Deploy.cpp:56
const DROP_START = 30;                     // m over the body's centre (Bodycam.DropHeight, Deploy.cpp:59)
const BODY_CENTRE = 1.0;                   // the capsule's middle above the feet (FPC:566)
const DROP_HEIGHT_ALPHA = [0, 0.036, 0.128, 0.253, 0.425, 0.622, 0.808, 0.946, 1];
const DROP_PITCH_ALPHA = [0, 0.043, 0.156, 0.316, 0.5, 0.684, 0.844, 0.957, 1];
const DROP_PITCH_AT = 2.5;                 // the look comes up from here ...
const DROP_PITCH_TIME = 0.5;               // ... over this long
const DROP_FOV_START = 90;                 // Deploy.cpp:64-77
const DROP_FOV_OPEN = [0.6, 1];            // share of the drop over which the lens opens to the body camera's
const DROP_BLACK = [0.05, 0.55];           // SDeploy.cpp:217-223: seconds over which the picture comes out of black

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;

function smoothStep(a, b, x) {
  if (x < a) return 0;
  if (x >= b) return 1;
  const t = (x - a) / (b - a);
  return t * t * (3 - 2 * t);
}

function curve(table, x) {                 // 0..1 over 8 straight pieces
  const at = clamp(x, 0, 1) * 8;
  const i = Math.min(Math.floor(at), 7);
  return lerp(table[i], table[i + 1], at - i);
}

function wrapPi(a) {
  a %= Math.PI * 2;
  if (a > Math.PI) a -= Math.PI * 2;
  else if (a < -Math.PI) a += Math.PI * 2;
  return a;
}

// Writes a pose to a three.js camera: yaw about +Y, then pitch (Euler order YXZ, no roll).
function aim(camera, x, y, z, yaw, pitch, fovH) {
  const hx = pitch * 0.5;
  const hy = yaw * 0.5;
  const sx = Math.sin(hx);
  const cx = Math.cos(hx);
  const sy = Math.sin(hy);
  const cy = Math.cos(hy);
  camera.position.set(x, y, z);
  camera.quaternion.set(sx * cy, cx * sy, -sx * sy, cx * cy);
  const fov = 2 * Math.atan(Math.tan(fovH * D2R * 0.5) / FOV_ASPECT) * R2D;
  if (camera.fov !== fov) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
}

export function createCctv(def) {
  const cams = def && def.cams && def.cams.length ? def.cams : [NO_CAM];
  let index = 0;
  let clock = 0;
  let target = null;
  let lookYaw = 0;
  let lookPitch = 0;
  let lookFov = 55;
  let lookFresh = true;           // the next follow frame snaps (a cut), it does not ease
  let dropping = false;
  let dropT = 0;
  let dropFov = 120;
  const dropFrom = { x: 0, y: 0, z: 0, yaw: 0 };
  const dropTo = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, fovH: 120 };
  const listeners = [];

  const cctv = {
    count: cams.length,
    cut: true,
    fade: 0,
    fovH: cams[0].fov,
    get index() { return index; },
    get dropping() { return dropping; },
    get dropT() { return dropT; },
    set,
    next() { set(index + 1); },
    prev() { set(index - 1); },
    name() { return cams[index].name; },
    update,
    lookAt(t) {
      target = t || null;
      lookFresh = true;
    },
    startDrop,
    onDropEnd,
    cancelDrop() { dropping = false; cctv.fade = 0; },
  };

  function set(i) {
    const n = cams.length;
    index = ((Math.round(+i || 0) % n) + n) % n;
    cctv.cut = true;
    lookFresh = true;
  }

  // Where camera i has turned to at `time`: -1 .. +1 across its sweep, slowing into a rest at each end.
  function pan(i, time) {
    const sweep = cams[i].sweep || 0;
    if (sweep <= 0) return 0;
    const travel = 2 * sweep / PAN_SPEED;
    const cycle = 2 * (travel + PAN_REST);
    let t = (time + i * PAN_STAGGER * cycle) % cycle;
    if (t < 0) t += cycle;
    if (t < travel) return -1 + 2 * smoothStep(0, 1, t / travel);
    t -= travel;
    if (t < PAN_REST) return 1;
    t -= PAN_REST;
    if (t < travel) return 1 - 2 * smoothStep(0, 1, t / travel);
    return -1;
  }

  function follow(dt, camera, c) {
    const lead = FOLLOW_LEAD;
    const dx = target.x + (+target.vx || 0) * lead - c.p[0];
    const dy = target.y + (+target.vy || 0) * lead - c.p[1];
    const dz = target.z + (+target.vz || 0) * lead - c.p[2];
    const far = Math.hypot(dx, dy, dz);
    const yaw = Math.atan2(-dx, -dz);
    const aspect = camera.aspect > 0 ? camera.aspect : FOV_ASPECT;
    let pitch = Math.atan2(dy, Math.hypot(dx, dz));
    if (lookFresh) {
      // a cut: the look and the lens snap (Deploy.cpp:908-931)
      lookFresh = false;
      lookYaw = yaw;
      lookPitch = pitch;
      lookFov = target.frame ? clamp(2 * Math.atan(target.frame * 1.25 * aspect / Math.max(far, 2)) * R2D, target.narrow || CUT_FOV[0], CUT_FOV[1])
        : clamp(2 * Math.atan(CUT_FRAME / Math.max(far, 2)) * R2D, CUT_FOV[0], CUT_FOV[1]);
    } else {
      const want = clamp(2 * Math.atan((target.frame || FOLLOW_FRAME) * aspect / Math.max(far, 1.5)) * R2D, target.narrow || FOLLOW_FOV[0], FOLLOW_FOV[1]);
      lookFov += (want - lookFov) * clamp(dt * FOLLOW_FOV_SPEED, 0, 1);
      // the subject sits a little above the middle: menus cover the bottom (Deploy.cpp:1090)
      pitch -= lookFov / Math.max(aspect, 1) * 0.10 * D2R;
      const a = clamp(dt * FOLLOW_LOOK_SPEED, 0, 1);
      lookYaw += wrapPi(yaw - lookYaw) * a;
      lookPitch += (pitch - lookPitch) * a;
    }
    cctv.fovH = lookFov;
    aim(camera, c.p[0], c.p[1], c.p[2], lookYaw, lookPitch, lookFov);
  }

  function update(dt, camera, time) {
    const step = dt > 0 ? dt : 0;
    clock = typeof time === 'number' ? time : clock + step;
    if (dropping) {
      dropT = Math.min(dropT + step, DROP_SECONDS);
      const T = dropT;
      const a = curve(DROP_HEIGHT_ALPHA, T / DROP_SECONDS);
      const pitch = lerp(-90, dropTo.pitch * R2D, curve(DROP_PITCH_ALPHA, (T - DROP_PITCH_AT) / DROP_PITCH_TIME)) * D2R;
      const fovH = lerp(DROP_FOV_START, dropFov, smoothStep(DROP_FOV_OPEN[0], DROP_FOV_OPEN[1], T / DROP_SECONDS));
      cctv.fovH = fovH;
      cctv.fade = 1 - smoothStep(DROP_BLACK[0], DROP_BLACK[1], T);
      aim(camera, lerp(dropFrom.x, dropTo.x, a), lerp(dropFrom.y, dropTo.y, a), lerp(dropFrom.z, dropTo.z, a), dropTo.yaw, pitch, fovH);
      if (T >= DROP_SECONDS) {
        dropping = false;
        cctv.fade = 0;
        const fns = listeners.slice();
        for (let i = 0; i < fns.length; i++) fns[i]();
      }
      return;
    }
    const c = cams[index];
    if (target) {
      follow(step, camera, c);
    } else {
      cctv.fovH = c.fov;
      aim(camera, c.p[0], c.p[1], c.p[2], c.yaw + (c.sweep || 0) * pan(index, clock), c.pitch, c.fov);
    }
    cctv.cut = false;
  }

  function startDrop(spawn, eyeHeight, fovH) {
    const eye = typeof eyeHeight === 'number' ? eyeHeight : EYE_H;
    bodycamRest(spawn.x, spawn.y, spawn.z, spawn.yaw || 0, eye, dropTo);
    dropFov = typeof fovH === 'number' ? fovH : dropTo.fovH;
    dropFrom.x = spawn.x;
    dropFrom.y = spawn.y + BODY_CENTRE + DROP_START;
    dropFrom.z = spawn.z;
    dropT = 0;
    dropping = true;
    cctv.cut = true;
    cctv.fade = 1;
  }

  function onDropEnd(fn) {
    listeners.push(fn);
    return () => {
      const i = listeners.indexOf(fn);
      if (i >= 0) listeners.splice(i, 1);
    };
  }

  return cctv;
}
