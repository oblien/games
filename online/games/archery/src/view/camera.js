// The camera: over the shoulder, closer while drawing, pulled in by walls without popping. Kicks, shakes, the view of a defeated archer, the seats of the
// hecklers and the flight past both stands when a match begins. Springs and cover handling come from the original (war/camera.js, shared/follow.js).
import { ACT, CFG } from '../config.js';
import { floorAt } from '../sim/collide.js';
import { leftOf } from '../data/maps.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ease = (a, b, v) => ((v = clamp((v - a) / (b - a), 0, 1)), v * v * (3 - 2 * v));
const RAD = Math.PI / 180, STEPS = 28, turn = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
/** docs/DESIGN.md section 7. aim: while drawing */
const VIEW = {
  wide: { back: 3.4, aimBack: 2.3, side: 0.7, aimSide: 0.95, fov: 74, aimFov: 59, touchFov: 62 },
  tall: { back: 3.8, aimBack: 2.75, side: 0.45, aimSide: 0.62, fov: 84, aimFov: 70, touchFov: 70 },
};
const HEAD = 1.72, FLIGHT = 4000;

/**
 * Critically damped move of o[key] towards target, exact for every frame time. It starts from the present speed, so a change of target never jerks.
 * speed: name of the field that holds the velocity
 */
function damp(o, key, speed, target, omega, dt) {
  const x = o[key] - target, e = Math.exp(-omega * dt), t = (o[speed] + omega * x) * dt;
  o[key] = target + (x + t) * e;
  o[speed] = (o[speed] - omega * t) * e;
}

/** Signed distance from a point to the nearest solid it could run into, less than 0 inside. pad: how much the camera needs around it. */
export function clearance(map, cut, x, y, z, pad = 0.2) {
  let gap = 9;
  for (const s of map.solids) {
    if (s.seg > 0 && s.seg <= cut) continue;
    const above = y - s.h - 0.12;
    if (above > gap) continue;
    const side = s.type === 'cyl' ? Math.hypot(x - s.x, z - s.z) - s.r : Math.max(s.x0 - x, x - s.x1, s.z0 - z, z - s.z1);
    gap = Math.min(gap, Math.max(side - pad, above));
  }
  if (map.edge === 'wall') {
    const b = map.bounds;
    // The castle wall around the arena is lower than the seats of the hecklers. Above 4.5 m the camera may look over it.
    let edge = Math.min(x - b.x0, b.x1 - x, z - b.z0, b.z1 - z);
    if (map.shape.type === 'oct') edge = Math.min(edge, (map.shape.cut - Math.abs(x) - Math.abs(z)) / Math.SQRT2);
    gap = Math.min(gap, Math.max(edge - pad, y - 4.5));
  }
  return gap;
}
/** How far an arm (dx, dy, dz) may reach from a point before something is in the way. Shortens early beside a grazing wall, so it never pops. */
export function reach(map, cut, x, y, z, dx, dy, dz) {
  const length = Math.hypot(dx, dy, dz) || 1, step = length / STEPS, floor = Math.max(-30, floorAt(map, cut, x, z, y - 1)) + 0.28;
  let limit = length;
  for (let i = 1; i <= STEPS; i++) {
    const t = i / STEPS, travel = step * i;
    if (travel > limit + step) break;
    const h = y + dy * t;
    if (h < floor && (map.edge === 'wall' || Math.abs(x + dx * t) < leftOf(map, cut))) return Math.min(limit, Math.max(0, (length * (y - floor)) / -dy));
    const gap = clearance(map, cut, x + dx * t, h, z + dz * t) - 0.12 * Math.min(1, travel / 0.6);
    if (gap <= 0) return Math.min(limit, Math.max(0, travel + gap));
    limit = Math.min(limit, travel + gap * Math.max(2, 4 / travel));
  }
  return limit;
}

/** @param {import('../types.js').ViewContext} ctx */
export function createCamera({ camera, settings }) {
  // eye: pose of the last drawn frame, before shakes. zoom: factor for the look speed. free: the camera is not behind the own archer, so the crosshair aims at nothing.
  const eye = { x: 0, y: 2, z: 0, dx: 1, dy: 0, dz: 0, zoom: 1, free: true };
  const s = { aim: 0, aimV: 0, fov: 74, fovV: 0, arm: 3.4, wide: 0, wideV: 0, lift: 0, liftV: 0, kick: 0, kickV: 0, roll: 0, rollV: 0 };
  const at = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 }, last = { x: 0, y: 0, z: 0 };
  let shake = 0, punch = 0, punched = 0, time = 0, world = null, flight = 0, killer = -1, downAt = 0, blend = 1, fresh = true, back = { x: 0, y: 2, z: 0, yaw: 0, pitch: 0 }, played = false, still = 0, step = 0;

  const pose = (x, y, z, yaw, pitch) => Object.assign(at, { x, y, z, yaw, pitch });
  /** Start a soft change from the present picture to another kind of view. */
  function cutTo(k = 0) {
    Object.assign(back, { x: eye.x, y: eye.y, z: eye.z, yaw: Math.atan2(eye.dz, eye.dx), pitch: Math.asin(clamp(eye.dy, -1, 1)) });
    blend = k;
  }
  const shapeOf = () => (camera.aspect < 0.8 ? VIEW.tall : VIEW.wide);

  /** The usual view. The arm is traced from the head, sideways part included, so the camera can never look through a wall. */
  function shoulder(view, dt) {
    const v = shapeOf(), { look, map, cut } = view, b = view.body, c = Math.cos(look.yaw), n = Math.sin(look.yaw), cp = Math.cos(look.pitch), sp = Math.sin(look.pitch), k = clamp(s.aim, 0, 1);
    // In a snowball: further away, the ball is 3.2 m tall.
    const ball = view.me?.act === ACT.BALL ? 1 : 0;
    damp(s, 'wide', 'wideV', ball, 7, dt);
    // Steps, landings and stairs: the body jumps, the picture glides.
    if (fresh || Math.abs(b.y - s.lift) > 6 || Math.hypot(b.x - last.x, b.z - last.z) > 4) (s.lift = b.y), (s.liftV = 0), (s.arm = 9);
    else damp(s, 'lift', 'liftV', b.y, b.act === ACT.PAD || b.act === ACT.AIR || b.act === ACT.FALL ? 30 : 16, dt);
    fresh = false;
    Object.assign(last, { x: b.x, y: b.y, z: b.z });
    const x = b.x, y = s.lift + HEAD + 0.5 * s.wide, z = b.z, side = v.side + (v.aimSide - v.side) * k, far = v.back + (v.aimBack - v.back) * k + 4.2 * s.wide;
    // Looking up: the arm would go through the floor and lose its sideways part with it. Shorten only the part behind.
    const up = Math.max(0, sp), depth = up > 0 ? Math.min(far, (y - s.lift - 0.32) / up) : far, lift = 0.34 - 0.16 * k + 0.1 * up;
    const dx = -c * cp * depth - n * side, dy = -sp * depth + lift * cp, dz = -n * cp * depth + c * side, length = Math.hypot(dx, dy, dz), safe = reach(map, cut, x, y, z, dx, dy, dz);
    if (safe <= s.arm) s.arm = safe;
    else s.arm += Math.min(7 * dt, (safe - s.arm) * (1 - Math.exp(-8 * dt)));
    const t = Math.min(1, s.arm / length);
    return pose(x + dx * t, y + dy * t, z + dz * t, look.yaw, look.pitch);
  }
  /** Four seconds past both stands, the camera ends behind the own archer. Any input ends it. */
  function fly(view, dt) {
    const f = 1 - flight / FLIGHT, stands = view.map.stands, own = view.me?.team ?? 0, first = stands[1 - own] ?? stands[0], second = stands[own] ?? stands[0], c = view.map.centre;
    const point = (p, q, h, out) => {
      const dx = c.x - p.x, dz = c.z - p.z, d = Math.hypot(dx, dz) || 1, a = Math.atan2(dz, dx) + (q - 0.5) * 1.1;
      out.x = p.x + Math.cos(a) * 9.5, out.z = p.z + Math.sin(a) * 9.5, out.y = h + 0.6 * Math.sin(q * Math.PI);
      out.yaw = Math.atan2(p.z - out.z, p.x - out.x), out.pitch = Math.atan2(1.9 - out.y, 9.5);
      return d;
    };
    const target = { ...at };
    if (f < 0.42) point(first, f / 0.42, 4.2, target);
    else if (f < 0.78) point(second, (f - 0.42) / 0.36, 4.2, target);
    else shoulder(view, dt), Object.assign(target, at);
    if (step !== (f < 0.42 ? 1 : f < 0.78 ? 2 : 3)) {
      step = f < 0.42 ? 1 : f < 0.78 ? 2 : 3;
      cutTo(step === 1 ? 1 : 0);
    }
    return Object.assign(at, target);
  }
  /** Defeated: a moment on the spot, then the head turns to the one who did it. */
  function down(view) {
    const b = view.body, t = (view.host - downAt) / 1000, foe = view.archers.find((a) => a.i === killer && a.alive), { look, map, cut } = view;
    const yaw = look.yaw, x = b.x, z = b.z, y = Math.max(-6, b.y) + 1.9, r = 3.6 + Math.min(1.4, t * 0.7), c = Math.cos(yaw), n = Math.sin(yaw), arm = reach(map, cut, x, y, z, -c * r, 1.1, -n * r) / Math.hypot(r, 1.1);
    pose(x - c * r * arm, y + 1.1 * arm, z - n * r * arm, yaw, -0.22);
    if (!foe || t < 0.3) return at;
    const k = ease(0.3, 1.1, t), fx = foe.x - at.x, fz = foe.z - at.z, fy = foe.y + 1.4 - at.y;
    at.yaw += turn(at.yaw, Math.atan2(fz, fx)) * k;
    at.pitch += (Math.atan2(fy, Math.hypot(fx, fz)) - at.pitch) * k;
    return at;
  }

  return {
    /** Pose of the last drawn frame, read by net/client.js to find out where the crosshair points. */
    eye,
    shake: (k) => { if (!settings.reducedMotion) shake = Math.min(1, shake + k); },
    punch: (degrees) => { if (!settings.reducedMotion) punch = clamp(punch + degrees, -10, 7); },
    /** Seconds of the opening flight that are left, 0 when it is over. For HUD and sound. */
    get intro() { return Math.max(0, flight / 1000); },
    update(view, dt) {
      time += dt;
      const { look, me, map } = view, v = shapeOf(), calm = settings.reducedMotion;
      for (const e of view.events) {
        if (e.name === 'defeat' && me && e.i === me.i) (killer = e.by), (downAt = view.host), cutTo();
        if (e.name === 'spawn' && me && e.i === me.i && killer !== -1) (killer = -1), cutTo(0.35);
        if (e.name === 'my:shot') s.kickV += (e.o ? 0.8 : 0.4) * 22;
        if (e.name === 'my:land') s.liftV -= 1.6;
        if ((e.name === 'phase' && (e.p === 'intro' || e.p === 'flight')) && !calm) flight = FLIGHT;
      }
      if (view.ready && world !== view.n) {
        // A new world. The first one of a match opens with the flight, rounds and events afterwards start at once.
        const match = view.mode !== 'warmup';
        if (match && !played && !calm && map.stands.length > 1 && view.rules?.teams) flight = FLIGHT, step = 0;
        if (match !== played) played = match;
        world = view.n;
        fresh = true;
        blend = 1;
        killer = -1;
      }
      const busy = Math.abs(look.yaw - at.lookYaw || 0) + Math.abs(look.pitch - at.lookPitch || 0) > 0.002 || view.holding > 0 || Math.hypot(view.body.vx || 0, view.body.vz || 0) > 0.6;
      at.lookYaw = look.yaw, at.lookPitch = look.pitch;
      still = busy ? still + dt : 0;
      if (flight > 0) {
        flight -= dt * 1000;
        if (still > 0.05 && flight > 400) flight = 0;
        if (flight <= 0) cutTo(0.25);
      }

      const drawn = me?.alive ? me.draw : 0, f = drawn * drawn * (3 - 2 * drawn), focus = drawn > 0 ? 0.2 + 0.8 * f : 0;
      damp(s, 'aim', 'aimV', focus, focus > s.aim ? 20 : 11, dt);
      let own = false;
      if (flight > 0) fly(view, dt);
      else if (!me || me.out) {
        const seat = map.seats[(me?.i ?? 0) % map.seats.length];
        pose(seat.x, seat.y, seat.z, look.yaw, look.pitch);
        if (fresh) blend = 1;
      } else if (!me.alive && killer !== -1) down(view);
      else if (!me.alive) shoulder(view, dt);
      else (own = true), shoulder(view, dt);

      let { x, y, z, yaw, pitch } = at;
      if (blend < 1) {
        blend = Math.min(1, blend + dt / 0.55);
        const k = ease(0, 1, blend);
        x = back.x + (x - back.x) * k, y = back.y + (y - back.y) * k, z = back.z + (z - back.z) * k;
        yaw = back.yaw + turn(back.yaw, yaw) * k, pitch = back.pitch + (pitch - back.pitch) * k;
      }
      // What the crosshair points at. Everything after this line only shakes the picture.
      const cp = Math.cos(pitch);
      Object.assign(eye, { x, y, z, dx: Math.cos(yaw) * cp, dy: Math.sin(pitch), dz: Math.sin(yaw) * cp, free: !own || (blend < 0.6 && flight <= 0 && killer === -1 ? false : !own) });

      const wide = v.fov - (v.fov - (settings.phone ? v.touchFov : v.aimFov)) * clamp(s.aim, 0, 1.05);
      damp(s, 'fov', 'fovV', wide, 26, dt);
      punch *= Math.exp(-9 * dt);
      punched += (punch - punched) * (1 - Math.exp(-40 * dt));
      shake = Math.max(0, shake - dt * 1.9);
      damp(s, 'kick', 'kickV', 0, 22, dt);
      damp(s, 'roll', 'rollV', me?.alive && me.act === ACT.ROLL && !calm ? -1.6 * RAD : 0, 14, dt);
      eye.zoom = Math.tan((s.fov * RAD) / 2) / Math.tan((v.fov * RAD) / 2);
      const fov = clamp(s.fov - punched, 30, 105), amount = calm ? 0 : shake * shake;
      if (Math.abs(camera.fov - fov) > 0.01) (camera.fov = fov), camera.updateProjectionMatrix();
      const jy = amount * 0.05 * (Math.sin(time * 47) + 0.6 * Math.sin(time * 83)), jp = amount * 0.045 * (Math.sin(time * 53 + 1) + 0.6 * Math.sin(time * 71)) + (calm ? 0 : s.kick * RAD), qc = Math.cos(pitch + jp);
      camera.position.set(x, y, z);
      camera.lookAt(x + Math.cos(yaw + jy) * qc, y + Math.sin(pitch + jp), z + Math.sin(yaw + jy) * qc);
      camera.rotateZ(amount * 0.04 * Math.sin(time * 40) + s.roll);
      camera.updateMatrixWorld();
    },
  };
}
void CFG;
