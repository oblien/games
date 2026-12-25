// The camera man. Reads the View, returns a Camera (engine/lens.js). Owned by the world package.
// Baseline: follows ball and me, wide postcard in menus, low comic angle in a freeze, a push-in after goals. Values were checked in dev/still.js.
import { spanForFov } from '../engine/lens.js';
import { turnTo } from './space.js';

const DEG = 180 / Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** Distance by pitch size, landscape / portrait. */
const DIST = { S: [14.5, 14.5], M: [16.5, 16.5], L: [18.5, 18] };

export function createCameras() {
  const c = { x: 0, z: 0, pitch: 14, yaw: 0, roll: 0, dist: 17, fov: 36, anchor: 0.7 }, out = { ...c, span: 20 };
  let kind = 'menu', since = 0, shake = 0, time = 0, goalAt = -9, goal = null, last = '';
  const cameras = {
    get kind() { return kind; },
    /** metres, fades within a third of a second */
    shake(power) { shake = Math.max(shake, power); },
    /** @param {import('../contract/view.js').View} V @returns {import('../engine/lens.js').Camera} */
    update(V, dt, w, h) {
      time += dt; since += dt; shake *= Math.exp(-dt * 9);
      for (const e of V.events) if (e.name === 'goal') { goalAt = time; goal = e; shake = 0.12; }
      const portrait = V.space.portrait, b = V.ball ?? { x: 0, y: 0, z: 0, vx: 0, vz: 0 }, me = V.me ?? b, f = V.field, play = V.screen === 'play' || V.screen === 'countdown', dist = DIST[V.rules.size][portrait ? 1 : 0];
      let t, speed = 3.2;
      const along = portrait ? f.halfLen : f.halfWid, across = portrait ? f.halfWid : f.halfLen;
      if (V.freeze) {
        const k = V.kids.find((n) => n.slot === V.freeze.by) ?? me, a = k.mine ? V.goals.theirs : V.goals.mine, yaw = Math.atan2(a.x - k.x, -(a.z - k.z)) * DEG - 28;
        kind = 'freeze'; speed = 7;
        t = { x: k.x, z: k.z, pitch: 6, yaw, roll: 6, dist: 4.4, fov: 50, anchor: 0.86 };
      } else if (time - goalAt < 2.6 && goal && play) {
        kind = 'goal'; speed = 4;
        const k = V.kids.find((n) => n.slot === goal.by) ?? me;
        t = { x: k.x, z: k.z, pitch: 12, yaw: 0, roll: 0, dist: 9, fov: 40, anchor: 0.74 };
      } else if (play) {
        kind = 'play';
        const px = clamp(b.x * 0.62 + me.x * 0.38 + b.vx * 0.18, -across + 5, across - 5), pz = clamp(b.z * 0.6 + me.z * 0.4, -along + 3, along - 3), lift = clamp((b.y - 3) * 0.5, 0, 3);
        t = portrait ? { x: px * 0.45, z: pz - 2.2, pitch: 27, yaw: 0, roll: 0, dist: dist + lift, fov: 52, anchor: 0.62 } : { x: px, z: pz * 0.4 + 0.3, pitch: 17, yaw: 0, roll: 0, dist: dist + lift, fov: 36, anchor: 0.7 };
      } else {
        kind = 'menu'; speed = 1.2;
        t = { x: Math.sin(time * 0.07) * 3, z: 1, pitch: 12, yaw: Math.sin(time * 0.05) * 5, roll: 0, dist: 17, fov: portrait ? 50 : 34, anchor: 0.76 };
      }
      if (kind !== last) { since = 0; if (last === '' ) Object.assign(c, t); last = kind; }
      const q = 1 - Math.exp(-dt * speed);
      for (const k of ['x', 'z', 'pitch', 'roll', 'dist', 'fov', 'anchor']) c[k] += (t[k] - c[k]) * q;
      c.yaw += turnTo(c.yaw / DEG, t.yaw / DEG) * DEG * q;
      Object.assign(out, c, { span: spanForFov(c.fov, c.dist, w, h) });
      if (shake > 0.004) { out.x += Math.sin(time * 71) * shake; out.anchor += Math.sin(time * 57) * shake * 0.03; }
      return out;
    },
    /** near plane for the engine */
    get near() { return c.dist < 8 ? 0.3 : 2; },
  };
  return cameras;
}
