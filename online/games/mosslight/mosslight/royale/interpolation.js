import { clamp, delta, mix } from './map.js';

// Only the host and offline games draw between fixed steps. Guests have
// their own prediction and interpolation for incoming room updates.
export const physicsStep = 1 / 40;

export function presentation(s) {
  const tracks = new WeakMap();
  const scene = Object.create(s);
  scene.players = [];
  scene.grenades = [];
  function track(a) {
    let pose = tracks.get(a);
    if (!pose) {
      pose = { display: {} };
      tracks.set(a, pose);
    }
    return pose;
  }
  function remember(a) {
    const pose = track(a);
    pose.x = a.x;
    pose.y = a.y;
    pose.z = a.z;
    pose.yaw = a.yaw;
    pose.pitch = a.pitch;
    pose.life = a.life;
    pose.id = a.id;
    pose.mount = a.mount;
    pose.hp = a.hp;
  }
  function blend(a, t) {
    const b = track(a);
    // Keep the visual counters on the display copy. Shots, ammo and
    // contact flags always take effect on the tick that produced them.
    const out = Object.assign(b.display, a);
    if (
      b.x === undefined ||
      b.id !== a.id ||
      b.life !== a.life ||
      b.mount !== a.mount ||
      b.hp === 0 ||
      a.hp === 0 ||
      (b.x - a.x) ** 2 + (b.y - a.y) ** 2 + (b.z - a.z) ** 2 > 4
    )
      return out;
    out.x = mix(b.x, a.x, t);
    out.y = mix(b.y, a.y, t);
    out.z = mix(b.z, a.z, t);
    if (a.yaw !== undefined) {
      out.yaw = b.yaw + delta(a.yaw, b.yaw) * t;
      out.pitch = mix(b.pitch, a.pitch, t);
    }
    return out;
  }
  return {
    beforeStep() {
      for (const p of s.players) remember(p);
      for (const g of s.grenades) remember(g);
    },
    at(remainder) {
      const t = s.winner === null ? clamp(remainder / physicsStep, 0, 1) : 1;
      for (const list of ['players', 'grenades']) {
        const source = s[list],
          target = scene[list];
        target.length = source.length;
        for (let i = 0; i < source.length; i++) target[i] = blend(source[i], t);
      }
      return scene;
    },
  };
}
