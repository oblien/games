import T from './three.js';

export const viewMode = { third: true };
const back = new T.Vector3();
const booms = new WeakMap();
const STEPS = 32;
const ease = (a, b, value) => {
  const t = Math.max(0, Math.min(1, (value - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function resetFollow(camera) { booms.delete(camera); }
export function followWeight(camera) { return booms.get(camera)?.weight ?? 0; }

// The caller supplies the eye pose every frame. Clearance is signed distance
// to solid geometry for a horizontal disk at (x, z, height), in metres.
// Near either pitch limit the camera describes a small circle around the
// head. Fit that entire orbit so rotating cannot alternately hit and clear
// a door frame. At ordinary pitches trace just the requested shoulder view.
function fit(eye, clearance, length, pitch) {
  const orbit = ease(.83, 1.23, Math.abs(pitch));
  const sweep = Math.hypot(back.x, back.z) * orbit;
  const step = length / STEPS;
  let limit = length;
  // Put a bound on how fast the orbit contracts as the player walks
  // toward the edge, even when the camera is almost directly overhead.
  if (orbit) {
    const room = Math.max(0, clearance(eye.x, eye.z, eye.y, 0) - .08);
    limit -= orbit * Math.max(0, length - room * 1.85);
  }
  for (let i = 1; i <= STEPS; i++) {
    const t = i / STEPS, travel = step * i;
    if (travel > limit + step) break;
    const along = t * (1 - orbit);
    const x = eye.x + back.x * along, z = eye.z + back.z * along;
    const h = eye.y + back.y * t;
    if (h < .28) return Math.min(limit, length * (eye.y - .28) / -back.y);
    const gap = clearance(x, z, h, sweep * t) - .12 * Math.min(1, travel / .6);
    // A grazing obstacle should start shortening the arm before the first
    // intersection. Taper this margin near the root so looking away from
    // nearby cover still allows a normal shoulder view.
    if (gap <= 0) return Math.min(limit, Math.max(0, travel + gap));
    limit = Math.min(limit, travel + gap * Math.max(2, 4 / travel));
  }
  return limit;
}

// Only the model visibility is latched. Camera position and orientation
// remain continuous through both thresholds, even in a very narrow gap.
export function follow(camera, clearance, distance, dt, { shoulder = .63, lift = .36, tilt = -.061, passage } = {}) {
  let st = booms.get(camera);
  if (!st) booms.set(camera, st = { length: Infinity, third: true, weight: 1 });
  if (!viewMode.third) {
    st.length = st.weight = 0;
    st.third = false;
    return false;
  }
  back.set(shoulder, lift, distance).applyQuaternion(camera.quaternion);
  const length = back.length();
  let safe = fit(camera.position, clearance, length, camera.rotation.x);
  // A thin doorway can cut across the middle of a long arm in a single
  // step. Approach its available depth gradually from either side.
  if (passage) {
    const allowance = passage.approach(camera.position);
    if (allowance < safe)
      safe = Math.min(safe, allowance + fit(passage.eye, passage.clearance, length, camera.rotation.x));
  }
  if (safe <= st.length) st.length = safe;
  else st.length += Math.min(7 * dt, (safe - st.length) * (1 - Math.exp(-8 * dt)));
  const travel = Math.max(0, st.length - .18 * (1 - ease(.25, 1.4, st.length)));
  st.weight = ease(0, 1.2, travel);
  st.third = travel > (st.third ? .79 : 1.08);
  camera.position.addScaledVector(back, travel / length);
  if (tilt) camera.rotateX(tilt * st.weight);
  camera.updateMatrixWorld();
  return st.third;
}
