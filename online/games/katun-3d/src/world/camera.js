// WORLD. The camera: fixed heading, north up, never needs a finger. Values from docs/PLAN.md 5.3.
import { Vector3 } from 'three';
import { clamp01, lerp, smooth } from './field.js';

const rad = (d) => (d * Math.PI) / 180;
/**
 * Scenic views. x, y, z: point to look at, y above the ground. yaw: from where, 0 = south, positive = from the east. sway: slow swing around it.
 * to: end of a flight of `seconds`. tall: changes for portrait. The title, intro and feast keep the mountains in the picture.
 */
export const SHOTS = Object.freeze({
  title: { x: 1, z: -6, y: 4.1, distance: 34, pitch: 9.5, fov: 40, yaw: 0.44, sway: 0.09, tall: { distance: 36, pitch: 13, fov: 52, y: 5.6 } },
  lobby: { x: 0, z: 1.2, y: 0.9, distance: 18.5, pitch: 25, yaw: 0.12, sway: 0.07, tall: { distance: 25, fov: 48, pitch: 30 } },
  intro: { x: -4, z: -24, y: 3, distance: 30, pitch: 15, fov: 44, yaw: -0.42, sway: 0, seconds: 4.6, to: { x: 0, z: 1, y: 1, distance: 43, pitch: 33, fov: 38, yaw: 0.05 }, tall: { distance: 34, fov: 56 } },
  count: { x: 0, z: 5.4, y: 0, distance: 47, pitch: 50, sway: 0, tall: { x: -15, distance: 50, fov: 50, seconds: 4.4, to: { x: 15 } } },
  contest: { x: 0, z: 1.6, y: 0.6, distance: 18.8, pitch: 44, sway: 0, tall: { distance: 26, fov: 50, pitch: 50 } },
  feast: { x: 0, z: 1, y: 1.7, distance: 16.5, pitch: 12, fov: 42, yaw: -0.3, sway: 0.16, tall: { distance: 19, fov: 56, pitch: 16 } },
});
const KEYS = ['x', 'y', 'z', 'distance', 'pitch', 'fov', 'yaw'];
/** A scenic view at a moment: portrait changes and flight included */
export function shotAt(name, tall, age = 0) {
  const base = { yaw: 0, fov: 34, sway: 0, seconds: 0, ...SHOTS[name] }, s = tall && base.tall ? { ...base, ...base.tall } : base, out = { sway: s.sway };
  const k = s.seconds ? smooth(age / s.seconds) : 0;
  for (const key of KEYS) out[key] = s.to && key in s.to && !(tall && base.tall && key in base.tall && !base.tall.to) ? lerp(s[key], s.to[key], k) : s[key];
  return out;
}
/** What a camera sees of flat ground: middle (relative to the point it looks at) and size. Low views end after 40 m. */
export function footprint({ distance, pitch, fov }, aspect) {
  const p = rad(pitch), f = rad(fov) / 2, h = Math.sin(p) * distance, back = Math.cos(p) * distance, top = p - f;
  const far = top > 0.02 ? Math.min(h / Math.tan(top), back + 32) : back + 32, close = h / Math.tan(Math.min(1.55, p + f)), slant = Math.hypot(far, h) * Math.cos(f);
  const wide = Math.min(64, 2 * slant * Math.tan(f) * aspect * 1.04 + 2.5), deep = Math.min(56, far - Math.max(0, close) + 3);
  return { z: back - (far + close) / 2, w: wide, d: deep };
}

/** @param {import('../engine/ink.js').Ink} ink */
export function createCamera(ink) {
  const { camera } = ink, at = new Vector3(0, 0, 2), want = new Vector3(), tmp = new Vector3(), ahead = new Vector3(), area = { x: 0, y: 0, z: 0, w: 40, d: 26 };
  let distance = 25, pitch = rad(52), fov = 34, sway = 0, yaw = 0, shot = null, shake = 0, zoom = 1, first = true, age = 0, drive = 1, key = '', foot = footprint({ distance: 25, pitch: 52, fov: 34 }, 1.78);
  /** How many animals run near me: driving a flock needs a wider view */
  function driving(view) {
    const me = view.me;
    let n = 0;
    if (me && view.match?.kind === 'season') for (const a of view.animals.values()) if ((a.mode === 'flee' || a.mode === 'walk' || a.mode === 'follow' || a.mode === 'hop') && Math.hypot(a.x - me.x, a.z - me.z) < 8.5) n++;
    return n >= 4 ? 1.1 : 1;
  }
  return {
    get shot() {
      return shot;
    },
    /** null follows the own villager, otherwise a key of SHOTS */
    set shot(name) {
      const next = SHOTS[name] ? name : null;
      if (next === shot) return;
      shot = next;
      age = 0;
    },
    /** Extra zoom from outside: 1 normal, below 1 closer */
    set zoom(v) {
      zoom = v;
    },
    get zoom() {
      return zoom;
    },
    /** Middle and size of the ground in the picture, for grass and weather */
    area,
    get distance() {
      return distance;
    },
    shake(amount) {
      shake = Math.min(0.5, shake + amount);
    },
    /** Next frame jumps instead of gliding */
    cut() {
      first = true;
    },
    /** @param {import('../net/client.js').View} view */
    update(view, dt, time) {
      const portrait = camera.aspect < 0.85, me = view.me;
      age += dt;
      const s = shot || !me ? shotAt(shot ?? 'lobby', portrait, age) : null, target = driving(view);
      drive += (target - drive) * (1 - Math.exp(-(target > drive ? 1.6 : 0.7) * dt));
      const goal = s ?? { distance: (portrait ? 26 : 25) * zoom * drive, pitch: portrait ? 56 : 52, fov: portrait ? 56 : 34, yaw: 0, sway: 0 };
      if (s) want.set(s.x, view.ground.height(s.x, s.z) + s.y, s.z);
      else {
        ahead.lerp(tmp.set(Math.sin(me.yaw) * 2, 0, Math.cos(me.yaw) * 2), 1 - Math.exp(-2.2 * dt));
        // Near the edge of the world the villager walks out of the middle instead of showing empty hills.
        const limit = portrait ? 31 : 27;
        want.set(Math.max(-limit, Math.min(limit, me.x + ahead.x)), view.ground.walk(me.x, me.z, view.el) + 0.7, Math.max(-27, Math.min(26.5, me.z + ahead.z)));
      }
      const flying = s && SHOTS[shot]?.seconds, k = first || (flying && age < dt * 2) ? 1 : 1 - Math.exp(-(s ? 2.6 : 7) * dt), q = first || (flying && age < dt * 2) ? 1 : 1 - Math.exp(-3 * dt);
      first = false;
      at.lerp(want, k);
      distance += (goal.distance - distance) * q;
      pitch += (rad(goal.pitch) - pitch) * q;
      fov += (goal.fov - fov) * q;
      yaw += (goal.yaw - yaw) * q;
      sway += (goal.sway - sway) * q;
      shake *= Math.exp(-9 * dt);
      const turn = yaw + Math.sin(time * 0.13) * sway;
      camera.position.set(at.x + Math.sin(turn) * Math.cos(pitch) * distance, at.y + Math.sin(pitch) * distance, at.z + Math.cos(turn) * Math.cos(pitch) * distance);
      // Low views must not dive into a hill.
      if (s) camera.position.y = Math.max(camera.position.y, view.ground.height(camera.position.x, camera.position.z) + 1.6);
      camera.lookAt(at);
      if (shake > 0.004) camera.position.add(tmp.set(Math.sin(time * 71) * shake, Math.sin(time * 83) * shake * 0.8, 0));
      if (Math.abs(camera.fov - fov) > 0.01) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
      // The strip of grass keeps its size while the camera only glides, otherwise every blade would wander.
      const now = shot + ':' + (s ? 0 : 1) + ':' + Math.round(camera.aspect * 20);
      if (now !== key) {
        key = now;
        foot = footprint(s ? { ...goal, distance: Math.max(goal.distance, SHOTS[shot]?.to?.distance ?? 0) } : { distance: goal.distance * 1.1, pitch: goal.pitch, fov: goal.fov }, camera.aspect);
      }
      const low = clamp01((rad(30) - pitch) / rad(12));
      area.x = at.x - Math.sin(turn) * -foot.z * low;
      area.y = at.y;
      area.z = at.z + foot.z;
      area.w = foot.w;
      area.d = foot.d;
      ink.uniforms.planningRange.value = distance;
      ink.shadeAround(at.x, at.y, at.z - (s ? 2 : 1.5), s ? 26 : 21);
      if (s) ink.uniforms.peek.value.w = 0;
      else ink.uniforms.peek.value.set(me.x, view.ground.height(me.x, me.z) + (me.up ?? 0) + 0.9, me.z, 2.7);
    },
  };
}
