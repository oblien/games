// The follow camera. First version: orbit behind the body, stops at hills and trees, wider in portrait, in the air and in cars.
// yaw 0 looks to -z like everything in src/rules. The play package adds: event framing (def.camera), fly-over at the call,
// shoulder view while armed, building view, dragon lock and the small things from aim() in the old main.js.
import { footing, blocked, clamp } from '../rules/island.js';

const { sin, cos, exp, abs, max, min } = Math;

export function createCamera(camera) {
  const c = { yaw: 0.065, pitch: 0.2, zoom: 8, dist: 8, x: 0, y: 3, z: 16, invert: { x: 1, y: 1 }, still: false };
  let first = true;
  c.look = (dx, dy) => {
    c.yaw += dx * c.invert.x;
    c.pitch = clamp(c.pitch + dy * c.invert.y, -0.9, 1.3);
  };
  /** @param {import('../core/types.js').Frame} f */
  c.update = (f) => {
    const a = f.me, dt = f.dt;
    if (!a) return;
    const tall = camera.aspect < 1, event = f.fest?.phase === 'play' ? f.def?.camera : null;
    let want = c.zoom + (event?.distance ? event.distance - 8 : 0), lift = 1.23, fov = event?.fov ?? 55;
    if (a.mode === 'fly' || a.mode === 'arc' || a.mode === 'glide') want += tall ? 6 : 4;
    if (a.mode === 'car' || a.mode === 'rider') (want += 2 + a.speed * 0.06), (fov += 3 + a.speed * 0.25), (lift += 0.7);
    if (a.mode === 'dragon') (want += tall ? 24 : 12), (lift += 3.1);
    if (tall) fov += 8;
    // Follow the body smoothly in height, exactly on the ground plane.
    const k = first ? 1 : 1 - exp(-dt * 14);
    c.x += (a.x - c.x) * (first ? 1 : 1 - exp(-dt * 26));
    c.z += (a.z - c.z) * (first ? 1 : 1 - exp(-dt * 26));
    c.y += (a.y - c.y) * k;
    const pitch = max(c.pitch, event?.pitch ? event.pitch * 0.55 : -0.9), x = c.x, y = c.y + lift, z = c.z;
    const vx = -sin(c.yaw) * cos(pitch), vy = sin(pitch), vz = cos(c.yaw) * cos(pitch);
    for (let d = 1.2; d < want; d += 0.4) {
      const px = x + vx * d, py = y + vy * d, pz = z + vz * d;
      if (py < footing(f.field, px, pz, a.y) + 0.4 || blocked(px, pz, py, 0.13, null, f.field)) {
        want = max(2.35, d - 0.25);
        break;
      }
    }
    c.dist = first ? want : min(want, c.dist + (want - c.dist) * (1 - exp(-dt * 8)));
    camera.position.set(x + vx * c.dist, y + vy * c.dist, z + vz * c.dist);
    camera.lookAt(x, y + min(0.74, c.dist * 0.09), z);
    if (abs(camera.fov - fov) > 0.05) {
      camera.fov += (fov - camera.fov) * (first ? 1 : 1 - exp(-dt * 6));
      camera.updateProjectionMatrix();
    }
    camera.updateMatrixWorld();
    Object.assign(f.view, { x: camera.position.x, y: camera.position.y, z: camera.position.z, yaw: c.yaw, pitch: -pitch, fov: camera.fov });
    first = false;
  };
  c.snap = () => (first = true);
  return c;
}
