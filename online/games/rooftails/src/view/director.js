// Cameras that are not aiming: shake and roll on top of the aim camera, the tour of the Reveal, and the podium in the yard.
import * as THREE from 'three';
import { KINDS } from '../core/tables.js';
import { smooth } from '../core/math.js';

export const STOP = 2.2;
/**
 * Where to stand for a good look at a hiding place: in front of the prop, a little above, with a free line of sight.
 * @returns {{x:number,y:number,z:number,yaw:number}} the direction with the most room
 */
export function viewpoint(space, stop, distance) {
  const k = KINDS[stop.kind], ty = stop.y + k.h * 0.55;
  let best = null;
  for (let n = 0; n < 16; n++) {
    const turn = (n % 2 ? 1 : -1) * Math.ceil(n / 2) * 0.4, a = stop.yaw + turn, dx = -Math.sin(a), dz = -Math.cos(a), rise = 0.3, l = Math.hypot(1, rise);
    const free = space.ray(stop.x, ty, stop.z, dx / l, rise / l, dz / l, distance + 0.3, { props: false, radius: 0.15 }).t;
    const score = Math.min(free, distance) - Math.abs(turn) * 0.22;
    if (!best || score > best.score) best = { score, reach: Math.max(0.8, Math.min(distance, free - 0.25)), dx: dx / l, dy: rise / l, dz: dz / l };
  }
  return best;
}

export function createDirector(camera, props) {
  let round = null, world = null, trauma = 0, roll = 0, kick = 0, started = -1, from = 0, spots = null, active = false, phase = '';
  const focus = new THREE.Vector3(), eye = new THREE.Vector3(), aim = new THREE.Vector3(), M = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0);
  void props;
  const look = (ex, ey, ez, tx, ty, tz, fov) => {
    camera.position.set(ex, ey, ez);
    M.lookAt(camera.position, aim.set(tx, ty, tz), UP);
    camera.quaternion.setFromRotationMatrix(M);
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  };
  const director = {
    focus,
    get active() { return active; },
    /** Reveal: number of the stop, seconds into it and where the prop stands. null when nothing is revealed */
    stop: null,
    /** Furniture that only these scenes have, for props.update */
    extra: [],
    /** Podium places, 1st 2nd 3rd: { x, y, z, yaw } */
    podium: null,
    load(r, w) {
      [round, world] = [r, w];
      director.podium = null;
      started = -1;
    },
    shake(amount) {
      trauma = Math.min(1, trauma + amount);
    },
    kick(radians, side = 0) {
      kick += radians;
      roll += side;
    },
    update(frame, clock, dt, taste) {
      const { match } = frame, portrait = camera.aspect < 1;
      active = false;
      director.stop = null;
      director.extra.length = 0;
      if (match.phase !== phase) {
        phase = match.phase;
        started = -1;
      }
      if (match.phase === 'reveal' && match.reveal?.length && round) {
        const stops = match.reveal;
        if (started < 0) {
          // The server's clock decides which stop we are at, also for somebody who joins in the middle.
          const whole = Math.min(match.total || 99, stops.length * STOP + 1.2);
          from = Math.max(0, whole - match.left);
          if (!(from < whole)) from = 0;
          started = clock - from;
          spots = stops.map((s) => viewpoint(round.space, s, (portrait ? 2.9 : 2.3) + KINDS[s.kind].h * 0.9));
        }
        const t = clock - started, n = Math.min(stops.length - 1, Math.floor(t / STOP)), u = Math.min(1.35, (t - n * STOP) / STOP), s = stops[n], w = spots[n] ?? viewpoint(round.space, s, 2.6), k = KINDS[s.kind];
        const near = w.reach * (1 - 0.3 * smooth(u)), ty = s.y + k.h * 0.5;
        eye.set(s.x + w.dx * near, ty + w.dy * near + 0.12, s.z + w.dz * near);
        look(eye.x, eye.y, eye.z, s.x, ty + 0.1 * u, s.z, portrait ? 58 : 44);
        focus.set(s.x, s.y, s.z);
        director.stop = { n, t: t - n * STOP, ...s };
        // A hider that was caught or has left is not in the Frame any more: put its last disguise back on its spot, until the cat is out.
        stops.forEach((v, i) => {
          if (i < 10 && (i > n || (i === n && director.stop.t < 1.3)) && !frame.movers.some((m) => m.kind === v.kind && Math.hypot(m.x - v.x, m.z - v.z) < 0.25 && Math.abs(m.y - v.y) < 0.3)) director.extra.push(v);
        });
        active = true;
      } else if (match.phase === 'podium' && round && world) {
        const y = world.layout.yard;
        director.podium ??= stage(round, y);
        const p = director.podium, a = p.yaw + Math.sin(clock * 0.16) * 0.24, d = portrait ? 5.2 : 3.7;
        look(p.x - Math.sin(a) * d, p.y + (portrait ? 1.6 : 1.15), p.z - Math.cos(a) * d, p.x, p.y + 0.62, p.z, portrait ? 58 : 42);
        focus.set(p.x, p.y, p.z);
        // Everybody else came as furniture, clapping behind the blocks.
        const rows = [...(match.result?.rows ?? [])].sort((q, r) => r.score - q.score).slice(3, 12), c = Math.cos(p.yaw), s = Math.sin(p.yaw), kinds = KINDS.filter((k) => k.cls === 'medium' || k.cls === 'small');
        rows.forEach((r, i) => {
          const side = i % 2 ? 1 : -1, x = side * (0.55 + Math.floor(i / 2) * 0.62), z = 0.95 + (i % 3) * 0.12, k = kinds[(r.seat * 7 + 3) % kinds.length], hop = Math.abs(Math.sin(clock * 5 + r.seat * 1.3));
          director.extra.push({ kind: k.index, color: r.seat % 3, x: p.x + c * x + s * z, y: p.y + hop * hop * 0.13, z: p.z - s * x + c * z, yaw: p.yaw - side * 0.15, roll: Math.sin(clock * 5 + r.seat * 1.3) * 0.09 });
        });
        active = true;
      } else if (match.phase === 'score' && director.last) focus.copy(director.last);
      if (active) director.last = focus.clone();
      // Shake: rotation only and small, so that aiming never moves away from the crosshair
      const e = trauma * trauma * (taste.shake ?? 1);
      trauma = Math.max(0, trauma - dt * 1.7);
      kick *= Math.exp(-dt * 16);
      roll *= Math.exp(-dt * 9);
      if (e > 0.0005 || Math.abs(kick) > 1e-5 || Math.abs(roll) > 1e-5) {
        const s = taste.shake ?? 1, a = clock * 31;
        camera.rotateX(e * 0.045 * Math.sin(a * 1.1 + 1) + kick * s);
        camera.rotateY(e * 0.04 * Math.sin(a * 0.93 + 4));
        camera.rotateZ(e * 0.07 * Math.sin(a * 0.71) + roll * s);
      }
    },
    quality() {},
    dispose() {},
  };
  return director;
}

/** Free place for the podium: the most open direction of the yard. */
function stage(round, yard) {
  const y = round.space.floor(yard.x, yard.z, yard.y + 0.5)?.y ?? yard.y;
  let best = null;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2, free = round.space.ray(yard.x, y + 1, yard.z, -Math.sin(a), 0, -Math.cos(a), 6, { props: false }).t, back = round.space.ray(yard.x, y + 1, yard.z, Math.sin(a), 0, Math.cos(a), 6, { props: false }).t;
    const score = Math.min(free, 5) + (6 - back) * 0.1;
    if (!best || score > best.score) best = { score, yaw: a };
  }
  return { x: yard.x, y, z: yard.z, yaw: best.yaw };
}
