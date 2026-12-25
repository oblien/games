// Attack is always up. No manual turning. Owner: arena.
import { ARENAS } from '../data/arenas.js';
import { attackZ, yawOf } from '../protocol.js';

const K = (v, to, speed, dt) => to + (v - to) * Math.exp(-speed * dt);
/** Distances from DESIGN section 7. */
const RIGS = { desktop: { fov: 48, up: 5.8, back: 10.5 }, landscape: { fov: 46, up: 6.5, back: 11.5 }, portrait: { fov: 70, up: 11, back: 12 }, tactic: { fov: 45, up: 19, back: 17 } };

export function createCamera(ctx) {
  const { THREE, world } = ctx, cam = world.camera, focus = new THREE.Vector3(), look = new THREE.Vector3(), ray = new THREE.Raycaster(), hit = new THREE.Vector3(), plane = new THREE.Plane(), pointer = new THREE.Vector2();
  let side = 1, kind = 'match', wide = 0, tactic = false, turn = 0, started = false;
  const rig = () => (tactic ? RIGS.tactic : world.gfx.height > world.gfx.width ? RIGS.portrait : ctx.phone ? RIGS.landscape : RIGS.desktop);
  return {
    focus,
    /** 1 = blue looks towards -z, -1 = red looks towards +z */
    get side() { return side; },
    get tactic() { return tactic; },
    set tactic(on) { tactic = on; },
    toWorld: (x, y) => ({ x: x * side, z: y * side }),
    show(k) { kind = k; },
    aim(nx, ny, from, frame) {
      pointer.set(nx, ny); ray.setFromCamera(pointer, cam);
      const a = ARENAS[frame.arena], z = attackZ(frame.team) * a.halfL;
      plane.set(hit.set(0, 0, 1), -z);
      if (ray.ray.intersectPlane(plane, hit) && Math.abs(hit.x - frame.goalX) < frame.goalW / 2 + 1.2 && hit.y > -0.2 && hit.y < frame.goalH + 1.5) return { yaw: yawOf(hit.x - from.x, z - from.z), h: Math.min(1, Math.max(0, hit.y / frame.goalH)) };
      plane.set(hit.set(0, 1, 0), 0);
      return ray.ray.intersectPlane(plane, hit) ? { yaw: yawOf(hit.x - from.x, hit.z - from.z), h: null } : { yaw: yawOf(0, attackZ(frame.team)), h: null };
    },
    update(dt, frame) {
      const r = rig(), me = frame.bodies[frame.me], o = frame.ball, a = ARENAS[frame.arena];
      side = frame.team === 1 ? -1 : 1;
      if (kind !== 'match') {
        turn += dt * 0.06;
        cam.position.set(Math.sin(turn) * 13, 5.5, Math.cos(turn) * 19); look.set(0, 2.5, 0); focus.set(0, 0, 0);
        world.gfx.fit(cam, { fov: 50, minWidth: 50 }); cam.lookAt(look);
        started = false;
        return;
      }
      const bx = o?.x ?? 0, bz = o?.z ?? 0;
      let tx = bx * 0.8, tz = bz;
      if (me) {
        tx = me.x * 0.65 + bx * 0.35; tz = me.z * 0.65 + bz * 0.35;
        const dx = tx - me.x, dz = tz - me.z, d = Math.hypot(dx, dz);
        if (d > 6) { tx = me.x + (dx / d) * 6; tz = me.z + (dz / d) * 6; }
        wide = K(wide, Math.hypot(bx - me.x, bz - me.z) > 12 ? 1 : 0, 4, dt);
      } else wide = K(wide, 1, 4, dt);
      const x = Math.min(a.halfW - 7, Math.max(-a.halfW + 7, tx)), k = started ? 7 : 1000;
      focus.set(K(focus.x, x, k, dt), 0, K(focus.z, tz, k, dt));
      const back = r.back * (1 + wide * 0.35), up = r.up * (1 + wide * 0.6);
      cam.position.set(focus.x, up, focus.z + back * side);
      look.set(focus.x, 1.1, focus.z - 3.2 * side);
      world.gfx.fit(cam, { fov: r.fov, minWidth: r === RIGS.portrait ? 44 : 60 });
      cam.lookAt(look);
      started = true;
    },
    event() {},
  };
}
