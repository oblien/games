// WORLD. The camera: fixed heading, north up, never needs a finger. Values from docs/DESIGN.md section 7.
import { Vector3 } from 'three';

const rad = (d) => (d * Math.PI) / 180;
/** Scenic views: low, with the mountains in the picture. at: point to look at, from the south. */
export const SHOTS = Object.freeze({
  title: { x: 0, z: 0, y: 1, distance: 27, pitch: 17, sway: 0.16 },
  lobby: { x: 0, z: 1.5, y: 0.6, distance: 19, pitch: 26, sway: 0.05 },
  intro: { x: 0, z: 0, y: 1, distance: 44, pitch: 30, sway: 0.3 },
  count: { x: 0, z: 6, y: 0, distance: 52, pitch: 48, sway: 0 },
  contest: { x: 0, z: 2, y: 0.6, distance: 20, pitch: 42, sway: 0 },
  feast: { x: 0, z: 2, y: 1, distance: 15, pitch: 20, sway: 0.12 },
});

/** @param {import('../engine/ink.js').Ink} ink */
export function createCamera(ink) {
  const { camera } = ink, at = new Vector3(0, 0, 2), want = new Vector3(), tmp = new Vector3(), ahead = new Vector3();
  let distance = 25, pitch = rad(52), fov = 34, sway = 0, shot = null, shake = 0, zoom = 1, first = true;
  return {
    get shot() {
      return shot;
    },
    /** null follows the own villager, otherwise a key of SHOTS */
    set shot(name) {
      shot = SHOTS[name] ? name : null;
    },
    /** 1 normal, 1.1 wider while driving sheep, 0.75 closer in contests */
    set zoom(v) {
      zoom = v;
    },
    shake(amount) {
      shake = Math.min(0.5, shake + amount);
    },
    /** @param {import('../net/client.js').View} view @param {number} portrait 0..1 */
    update(view, dt, time) {
      const portrait = camera.aspect < 0.85, s = shot && SHOTS[shot], me = view.me;
      const goal = s ? { d: s.distance * (portrait ? 1.35 : 1), p: s.pitch, f: portrait ? 46 : 34 } : { d: (portrait ? 26 : 25) * zoom, p: portrait ? 56 : 52, f: portrait ? 56 : 34 };
      if (s) want.set(s.x, view.ground.height(s.x, s.z) + s.y, s.z);
      else if (me) {
        ahead.lerp(tmp.set(Math.sin(me.yaw) * 2, 0, Math.cos(me.yaw) * 2), 1 - Math.exp(-2.2 * dt));
        want.set(me.x + ahead.x, view.ground.walk(me.x, me.z, view.el) + 0.7, me.z + ahead.z);
      }
      const k = first ? 1 : 1 - Math.exp(-(s ? 2.2 : 7) * dt), q = first ? 1 : 1 - Math.exp(-3 * dt);
      first = false;
      at.lerp(want, k);
      distance += (goal.d - distance) * q;
      pitch += (rad(goal.p) - pitch) * q;
      fov += (goal.f - fov) * q;
      sway += ((s?.sway ?? 0) - sway) * q;
      shake *= Math.exp(-9 * dt);
      const yaw = Math.sin(time * 0.13) * sway;
      camera.position.set(at.x + Math.sin(yaw) * Math.cos(pitch) * distance, at.y + Math.sin(pitch) * distance, at.z + Math.cos(yaw) * Math.cos(pitch) * distance);
      camera.lookAt(at);
      if (shake > 0.004) camera.position.add(tmp.set(Math.sin(time * 71) * shake, Math.sin(time * 83) * shake, 0));
      if (Math.abs(camera.fov - fov) > 0.01) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
      ink.uniforms.planningRange.value = distance;
      ink.shadeAround(at.x, at.y, at.z, s ? 26 : 21);
    },
  };
}
