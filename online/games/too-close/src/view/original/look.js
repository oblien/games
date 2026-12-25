// Free look with the mouse.
// Original picture code. The number above each piece is its line in the captured game.js.
import { Tv, createLook, wv } from './storm.js';
import { Quaternion, Vector3 } from 'three/webgpu';
import { heightAt } from '../../sim/fields.js';

// 3971
var Ev = 0.0036;
// 3972
var ey = -0.45;
// 3973
var ty = 0.85;
// 3974
var ny = 0.21;
// 3975
var ry = 0.04;
// 3976
var iy = 22;
// 3977
var ay = 2.6;
// 3978
var oy = 2.1;
// 3979
var sy = 4.2;
// 3980
function turnLook(e, t, n, r = 1) {
  (e.stilled > Tv && (e.nudged = 0), (e.stilled = 0), (e.nudged += Math.hypot(t, n)));
  let i = e.wantedYaw !== 0;
  if (e.nudged > (i ? wv : 14)) ((e.rested = 0), (e.yawPace = e.pitchPace = 0));
  else if (!i) return;
  ((e.wantedYaw += t * Ev * r), (e.wantedPitch = Math.max(ey, Math.min(ty, e.wantedPitch + n * Ev * r))));
}
// 3987
function ly(e, t, n, r) {
  let i = Math.max(-2.1, Math.min(oy, t - (e * r + t * 2) * r * n)),
    a = e + i * n;
  return a * e <= 0 || Math.abs(a) < 0.002 ? [0, 0] : [a, i];
}
// 3992
function stepLook(e, t, n, r) {
  if (((e.stilled += t), (e.rested = e.isHeld ? 0 : e.rested + t), !n || e.rested > 1.5)) {
    let t = Math.round(e.wantedYaw / (Math.PI * 2)) * Math.PI * 2;
    ((e.wantedYaw -= t), (e.yaw -= t));
  }
  if (!n)
    (([e.wantedYaw, e.yawPace] = ly(e.wantedYaw, e.yawPace, t, ay * 2)),
      ([e.wantedPitch, e.pitchPace] = ly(e.wantedPitch, e.pitchPace, t, ay * 2)));
  else if (e.rested > 1.5) {
    let n = t * Math.max(0, Math.min(1, (r - sy) / 4.2));
    [e.wantedYaw, e.yawPace] = ly(e.wantedYaw, e.yawPace, n, ay);
    let i = Math.abs(e.wantedPitch) < ry ? 0 : Math.max(-0.21, Math.min(ny, e.wantedPitch)),
      [a, o] = ly(e.wantedPitch - i, e.pitchPace, n, ay);
    ((e.wantedPitch = i + a), (e.pitchPace = o));
  }
  let i = 1 - Math.exp(-t * iy);
  ((e.yaw += (e.wantedYaw - e.yaw) * i),
    (e.pitch += (e.wantedPitch - e.pitch) * i),
    e.wantedYaw === 0 && Math.abs(e.yaw) < 5e-4 && (e.yaw = 0),
    e.wantedPitch === 0 && Math.abs(e.pitch) < 5e-4 && (e.pitch = 0));
}
// 4013
var dy = new Vector3(0, 1, 0);
// 4014
var fy = new Vector3();
// 4015
var py = new Quaternion();
// 4016
var my = new Quaternion();
// 4017
function applyLook(e, t, n) {
  if (n.yaw === 0 && n.pitch === 0) return;
  (py.setFromAxisAngle(dy, -n.yaw),
    fy.set(1, 0, 0).applyQuaternion(e.quaternion).applyQuaternion(py).setY(0).normalize(),
    py.premultiply(my.setFromAxisAngle(fy, -n.pitch)),
    e.position.sub(t).applyQuaternion(py).add(t),
    e.quaternion.premultiply(py));
  let r = heightAt(e.position.x, e.position.z) + 0.8;
  e.position.y < r && (e.position.y = r);
}
// 4027
var freeLook = createLook();
// 4028
function listenLook(e, t) {
  let n = (n) => {
      if (
        !(function (e, t, n, r) {
          return t && e.pointerType === `mouse` && (n || (e.buttons !== 0 && r));
        })(n, e(), !!document.pointerLockElement, n.target instanceof HTMLCanvasElement)
      )
        return;
      let { speed: r, isInverted: i } = t();
      turnLook(freeLook, n.movementX, i ? -n.movementY : n.movementY, r);
    },
    r = (e) => {
      e.button === 2 && (freeLook.isHeld = e.type === `mousedown`);
    },
    i = () => {
      freeLook.isHeld = !1;
    };
  return (
    window.addEventListener(`pointermove`, n),
    window.addEventListener(`mousedown`, r),
    window.addEventListener(`mouseup`, r),
    window.addEventListener(`blur`, i),
    () => {
      (window.removeEventListener(`pointermove`, n),
        window.removeEventListener(`mousedown`, r),
        window.removeEventListener(`mouseup`, r),
        window.removeEventListener(`blur`, i),
        i());
    }
  );
}

export { applyLook, freeLook, listenLook, stepLook, turnLook };
