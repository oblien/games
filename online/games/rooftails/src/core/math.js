// Small maths shared by rules, view and worlds. No DOM, no three.js.
//
// ONE direction convention for cameras, cats and furniture, the same as three.js rotation.y:
//   yaw 0 looks along -z, positive yaw turns left (counter-clockwise seen from above).
//   A prop's front (door, screen, face) is its local -z side. mesh.rotation.y = yaw, camera.rotation.y = yaw.
export { clamp, lerp, angleDelta, lerpAngle, follow, followAngle } from '../../../../shared/interp.js';

export const TURN = Math.PI * 2;
export const DEG = Math.PI / 180;
/** Unit direction of a yaw on the ground: [x, z] */
export const forward = (yaw) => [-Math.sin(yaw), -Math.cos(yaw)];
/** Unit direction to the right of a yaw: [x, z] */
export const right = (yaw) => [Math.cos(yaw), -Math.sin(yaw)];
/** Yaw that looks along (dx, dz) */
export const yawTo = (dx, dz) => Math.atan2(-dx, -dz);
/** Rotate a local offset by yaw: [x, z] in the world */
export const rotate = (x, z, yaw) => {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return [x * c + z * s, z * c - x * s];
};
/** Look direction as a unit vector [x, y, z]. Positive pitch looks up. */
export const lookDir = (yaw, pitch) => {
  const c = Math.cos(pitch);
  return [-Math.sin(yaw) * c, Math.sin(pitch), -Math.cos(yaw) * c];
};
export const wrap = (a) => {
  a %= TURN;
  return a > Math.PI ? a - TURN : a < -Math.PI ? a + TURN : a;
};
/** Rounds so that every device stores the same number */
export const cm = (v) => Math.round(v * 100) / 100;
export const milli = (v) => Math.round(v * 1000) / 1000;
export const dist2 = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
export const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
/** Distance from a point to a polyline given as [[x, z], ...] */
export function lineDistance(x, z, line) {
  let best = Infinity;
  for (let i = 1; i < line.length; i++) {
    const [ax, az] = line[i - 1], [bx, bz] = line[i], dx = bx - ax, dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return best;
}
