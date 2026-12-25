// The camera. In a fight it stays behind you and turns by itself only when the enemy leaves the middle of the picture. Outside of a
// fight it is a film camera: line-up inside the free part of the menus, gate, last blow, winner.
//
// rig.yaw                  direction the camera looks at on the ground, radians, 0 = +z. Controls use it: toWorld(move, rig.yaw + Math.PI)
// rig.look(dx, dy)         turn by hand (radians). Pauses the automatic for 2.5 s
// rig.update(frame, dt, real)   real: seconds of the player, when the picture runs in slow motion
// rig.shake(0..1)  rig.kick(0..1) landing  rig.punch(vx, vz) thrown  rig.push(0..1) closer for half a second
// rig.finale(victim, attacker)  rig.snap() after a teleport or a new round
import * as THREE from 'three';
import { FIELD } from '../data/arenas.js';
import { cameraClear } from '../sim/arena.js';
import { angleDelta, follow } from '../../../../shared/interp.js';

const rad = Math.PI / 180, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => a + (b - a) * t, smooth = (t) => t * t * (3 - 2 * t);
/** All numbers of DESIGN.md section 7 in one place. Pairs are [landscape, portrait] */
export const CAMERA = {
  distance: [9, 11.5], pitch: [22 * rad, 28 * rad], fov: [55, 68], crowd: { count: 3, near: 12, distance: [13, 14.5], pitch: 32 * rad },
  middle: 0.44, settle: 0.12, turn: 200 * rad, still: 3, hands: 2.5, chicken: { distance: [5.4, 6.8], pitch: 15 * rad, up: 0.55 },
  /** Metres that stay free in front of a wall, and how close the camera may come to a body */
  skin: 0.45, least: 0.55,
};

/** 0 in landscape, 1 in portrait, in between on tablets */
export const portraitShare = (width, height) => clamp((1.2 - width / Math.max(1, height)) / 0.58, 0, 1);

/** Metres to the fence from (x, z) in direction (dx, dz), which has length 1. In the start rooms: to their walls */
export function toFence(x, z, dx, dz, margin = CAMERA.skin) {
  const { gate, room } = FIELD;
  if (Math.abs(z) > gate.z - 1.5 && Math.abs(x) < room.halfX) {
    const side = z > 0 ? 1 : -1, far = dz * side > 1e-4 ? (room.z + room.halfZ - margin - z * side) / (dz * side) : 60, wide = Math.abs(dx) > 1e-4 ? (room.halfX - margin - x * Math.sign(dx)) / Math.abs(dx) : 60;
    return Math.max(0, Math.min(far, wide));
  }
  const a = FIELD.rx - margin, b = FIELD.rz - margin, A = (dx / a) ** 2 + (dz / b) ** 2, B = (2 * x * dx) / a ** 2 + (2 * z * dz) / b ** 2, C = (x / a) ** 2 + (z / b) ** 2 - 1, D = B * B - 4 * A * C;
  if (D <= 0) return 0;
  return Math.max(0, (-B + Math.sqrt(D)) / (2 * A));
}
const from = { x: 0, y: 0, z: 0 }, to = { x: 0, y: 0, z: 0 };
/**
 * How far back the camera can stand behind (x, y, z) when it looks along yaw. want: metres along the floor, up: metres above the point.
 * Never negative, never more than want.
 */
export function backRoom(arena, x, y, z, yaw, want, up) {
  const test = (turn) => {
    const dx = -Math.sin(yaw + turn), dz = -Math.cos(yaw + turn);
    from.x = x; from.y = y; from.z = z;
    to.x = x + dx * want; to.y = y + up; to.z = z + dz * want;
    const share = cameraClear(arena, from, to);
    return share >= 1 ? want : Math.max(0, share * want - CAMERA.skin);
  };
  const mid = test(0), side = Math.min(test(0.13), test(-0.13));
  // A pillar at the edge of the picture is felt before it is in the way, so the camera does not jump
  return Math.min(want, mix(mid, Math.min(mid, side), 0.45), toFence(x, z, -Math.sin(yaw), -Math.cos(yaw)));
}

export function createRig(ctx) {
  const { camera, gfx, fx } = ctx.engine, V = new THREE.Vector3(), eye = new THREE.Vector3(), aim = new THREE.Vector3(), eye0 = new THREE.Vector3(), aim0 = new THREE.Vector3();
  const at = { x: 0, y: 1.35, z: 0 }, lead = { x: 0, z: 0 };
  let yaw = Math.PI, pitch = CAMERA.pitch[0], hands = 0, byHand = 0, first = true, room = 9, turning = false, spin = 0, crowd = 0, push = 0, swoop = 0, watched = -1, fov = 55, blend = 1, blendTime = 0.6, scene = '', sceneT = 0, held = null;
  const last = { t: 9, victim: null, by: null, side: 1 }, view = { x: 0.5, y: 0.5, w: 1, h: 1, d: 8, pan: 0, on: false };
  const power = () => ctx.settings?.shake ?? 1, camFx = () => ctx.engine.fx ?? fx;

  /** Shows a shot. Changing from one kind of shot to another is a cut or, with seconds, a glide */
  function shot(name, glide = 0) {
    if (scene === name) return;
    scene = name;
    sceneT = 0;
    if (glide > 0) {
      eye0.copy(camera.position);
      camera.getWorldDirection(aim0).multiplyScalar(8).add(eye0);
      blend = 0;
      blendTime = glide;
    } else blend = 1;
  }
  function apply(wide, real) {
    if (blend < 1) {
      blend = Math.min(1, blend + real / blendTime);
      const t = smooth(blend);
      eye.lerpVectors(eye0, eye, t);
      aim.lerpVectors(aim0, aim, t);
    }
    camera.position.copy(eye);
    camera.up.set(0, 1, 0);
    camera.lookAt(aim);
    fov = Math.abs(fov - wide) > 30 ? wide : follow(fov, wide, 6, real);
    camera.userData.fov = fov;
    if (!camFx()?.update && Math.abs(camera.fov - fov) > 0.01) (camera.fov = fov), camera.updateProjectionMatrix();
  }
  const offset = (x, y) => {
    // Moves the picture so that its middle lands in the free part of the screen
    const w = Math.max(1, gfx.width || 1), h = Math.max(1, gfx.height || 1);
    if (Math.abs(x) + Math.abs(y) < 0.002) {
      if (camera.view?.enabled) camera.clearViewOffset();
      return;
    }
    camera.setViewOffset(w, h, Math.round(-x * w), Math.round(-y * h), w, h);
  };

  // ---------------------------------------------------------------- title, lobby, countdown, results
  function lineup(frame, real) {
    const results = frame.screen === 'results', title = frame.screen === 'title' || frame.screen === 'joining', w = ctx.parts.ui?.window?.() ?? FULL;
    const cx = clamp((w.x0 + w.x1) / 2, 0, 1), cy = clamp((w.y0 + w.y1) / 2, 0, 1), hw = clamp(w.x1 - w.x0, 0.2, 1), hh = clamp(w.y1 - w.y0, 0.2, 1), aspect = (gfx.width || 16) / (gfx.height || 9), f = mix(34, 40, portraitShare(gfx.width, gfx.height)), tan = Math.tan((f * rad) / 2);
    let left = 0, right = 0, meX = 0, n = 0;
    for (const u of frame.units) {
      if (!u.on || u.form === 'out') continue;
      if (results && u.form !== 'fighter') continue;
      left = n ? Math.min(left, u.x) : u.x;
      right = n ? Math.max(right, u.x) : u.x;
      if (u.me) meX = u.x;
      n++;
    }
    const half = (right - left) / 2 + 0.95, middle = (left + right) / 2, tall = results ? 2.9 : 2.65;
    // As close as height and width allow, but nobody gets smaller than a fifth of the free height
    const byHeight = tall / (2 * tan * hh * 0.94), byWidth = half / (tan * aspect * hw), d = clamp(Math.max(byHeight, byWidth), 4.2, Math.max(byHeight, Math.min(17, byHeight * 1.75))), seen = tan * aspect * hw * d, rest = Math.max(0, half - seen);
    const k = view.on ? 3 : 60, t = frame.time;
    view.on = true;
    view.x = follow(view.x, cx, k, real); view.y = follow(view.y, cy, k, real); view.d = follow(view.d, d, k * 0.8, real);
    // On a narrow phone the camera walks along the row, beginning with me
    view.pan = follow(view.pan, rest > 0.2 ? clamp(mix(meX, middle + Math.sin(sceneT * 0.32) * rest, smooth(clamp((sceneT - 2.5) / 3, 0, 1))), middle - rest, middle + rest) : middle, k * 0.7, real);
    const swing = title ? Math.sin(t * 0.13) * 0.42 : results ? Math.sin(t * 0.22) * 0.28 : Math.sin(t * 0.16) * 0.13, high = results ? 1.0 + Math.sin(t * 0.17) * 0.15 : title ? 1.45 + Math.sin(t * 0.11) * 0.35 : 1.5;
    aim.set(view.pan, results ? 1.22 : 1.12, results ? 0.4 : -0.25);
    eye.set(aim.x + Math.sin(swing) * view.d, high, aim.z + Math.cos(swing) * view.d);
    shot('lineup');
    apply(f, real);
    offset(view.x - 0.5, view.y - 0.5);
    yaw = Math.PI;
    first = true;
  }

  // ---------------------------------------------------------------- film
  /** My team in the start room, the arena, the gate rises. Seconds 0-5 before the first round. Returns false when it is over */
  function intro(frame, who, real) {
    const t = frame.clock + 5, side = who.z >= 0 ? 1 : -1;
    if (!(t >= 0 && t < 4.35) || Math.abs(who.z) < FIELD.gate.z - 1) return false;
    if (t < 1.75) {
      let x = 0, z = 0, n = 0;
      for (const u of frame.units) if (u.on && u.form !== 'out' && u.z * side > FIELD.gate.z - 1) (x += u.x), (z += u.z), n++;
      x /= n || 1; z /= n || 1;
      const s = smooth(t / 1.75), wide = 1 + portraitShare(gfx.width, gfx.height) * 0.45;
      eye.set(x + mix(-1.9, 1.5, s), mix(0.85, 1.35, s), z - side * mix(3.6, 3.1, s) * wide);
      aim.set(x, 1.3, z);
      shot('faces');
      apply(mix(52, 62, wide - 1), real);
    } else if (t < 2.95) {
      const s = (t - 1.75) / 1.2;
      eye.set(mix(17, 9, s), mix(10.5, 6.5, s), side * mix(-12, 0, s));
      aim.set(0, mix(1, 2.4, s), side * mix(6, 30, s));
      shot('arena');
      apply(58, real);
    } else {
      const s = smooth((t - 2.95) / 1.4);
      eye.set(mix(2.6, 0.7, s), mix(1.1, 1.9, s), side * mix(23.5, 30.5, s));
      aim.set(0, mix(2.3, 1.6, s), side * 38);
      shot('gate');
      apply(56, real);
    }
    offset(0, 0);
    yaw = side > 0 ? Math.PI : 0;
    first = true;
    return true;
  }
  /** The last blow from the side, low, while the picture runs slowly */
  function finale(frame, real) {
    const v = frame.units[last.victim], a = frame.units[last.by] ?? v;
    last.t += real;
    if (last.t > 1.35 || !v?.on) return false;
    const dx = v.x - a.x, dz = v.z - a.z, l = Math.hypot(dx, dz), ux = l > 0.1 ? dx / l : Math.sin(yaw), uz = l > 0.1 ? dz / l : Math.cos(yaw), wide = 1 + portraitShare(gfx.width, gfx.height) * 0.5, near = Math.min(l, 7);
    const mx = v.x - ux * near * 0.42, mz = v.z - uz * near * 0.42, push = 1 - last.t * 0.09, d = (4.4 + near * 0.55) * wide * push;
    if (last.t <= real) {
      // The side with more room
      const roomOf = (s) => backRoom(frame.match.arena, mx, 1.1, mz, Math.atan2(-uz * s, ux * s), d, 0.1);
      last.side = roomOf(1) >= roomOf(-1) ? 1 : -1;
    }
    const turn = Math.atan2(uz * last.side, -ux * last.side) + (last.t - 0.4) * 0.16, back = Math.max(1.6, backRoom(frame.match.arena, mx, 1.1, mz, turn + Math.PI, d, 0.1));
    eye.set(mx + Math.sin(turn) * back, 0.95, mz + Math.cos(turn) * back);
    aim.set(mx, 1.05, mz);
    shot('finale');
    apply(50, real);
    offset(0, 0);
    first = true;
    return true;
  }
  /** Whoever won stands in the light, the camera is at the height of a belt */
  function winner(frame, real) {
    const m = frame.match;
    if (m.winner == null) return false;
    let best = null, score = -1;
    for (const u of frame.units) {
      if (!u.on || u.form !== 'fighter' || (m.ffa ? u.slot : u.team) !== m.winner || u.act === 'fall') continue;
      const s = (u.slot === last.by && last.t < 20 ? 4 : 0) + (u.me ? 2 : 0) + u.hp;
      if (s > score) (best = u), (score = s);
    }
    if (!best) return false;
    const sun = ctx.engine.sun?.direction, wide = 1 + portraitShare(gfx.width, gfx.height) * 0.45, toSun = sun ? Math.atan2(-sun.x, -sun.z) : best.yaw, turn = best.yaw + clamp(angleDelta(best.yaw, toSun), -0.75, 0.75) + Math.sin(sceneT * 0.35 + 0.6) * 0.35, want = 4.3 * wide;
    const back = Math.max(1.8, backRoom(m.arena, best.x, 1.1, best.z, turn + Math.PI, want, 0));
    eye.set(best.x + Math.sin(turn) * back, 0.95 + sceneT * 0.03, best.z + Math.cos(turn) * back);
    aim.set(best.x, 1.35 + best.y * 0.5, best.z);
    shot('winner' + best.slot, scene === 'finale' ? 0 : 0.8);
    apply(46, real);
    offset(0, 0);
    first = true;
    return true;
  }

  // ---------------------------------------------------------------- the fight
  function chase(frame, who, real) {
    const p = portraitShare(gfx.width, gfx.height), bird = who.form === 'chicken' || who.form === 'egg', guest = who !== frame.me, foe = guest ? (frame.units[who.target] ?? null) : frame.target, fresh = first || scene !== 'chase';
    const height = bird ? CAMERA.chicken.up : 1.35 * Math.max(1, who.size || 1);
    if (watched !== who.slot && watched >= 0 && !fresh) {
      const far = Math.hypot(who.x - at.x, who.z - at.z);
      // A soft cut: glide when it is near, otherwise jump
      if (far < 13) {
        scene = '';
        shot('chase', 0.75);
      } else first = true;
    }
    watched = who.slot;
    if (first || fresh) {
      if (first && foe?.on) yaw = Math.atan2(foe.x - who.x, foe.z - who.z) || yaw;
      else if (first) yaw = who.yaw;
      if (Math.abs(who.z) > FIELD.gate.z - 3) yaw = who.z > 0 ? Math.PI : 0;
      at.x = who.x; at.z = who.z; at.y = height + who.y * 0.5;
      lead.x = lead.z = 0;
      spin = 0;
      turning = false;
      shot('chase', scene.startsWith('winner') || scene === 'finale' ? 0 : scene === 'gate' ? 0.55 : 0);
      room = 99;
    }
    // Automatic turning: only when the enemy leaves the middle of the picture, never when he stands next to me
    hands = Math.max(0, hands - real);
    byHand = follow(byHand, hands > 0 ? 1 : 0, hands > 0 ? 30 : 1.6, real);
    const half = Math.tan((camera.userData.fov ?? camera.fov) * rad * 0.5) * (camera.aspect || 1.7);
    let speed = 0;
    if (!hands) {
      if (foe?.on && foe.form !== 'out') {
        const dx = foe.x - who.x, dz = foe.z - who.z, d = Math.hypot(dx, dz), wish = d > 0.01 ? Math.atan2(dx, dz) : yaw, off = angleDelta(yaw, wish), back = Math.max(1, room), along = back + Math.cos(off) * d, side = along > 0.2 ? Math.abs((Math.sin(off) * d) / (along * half)) : 9;
        if (side > CAMERA.middle) turning = true;
        else if (side < CAMERA.settle) turning = false;
        const ease = smooth(clamp((d - CAMERA.still) / 2.2, 0, 1));
        if (turning && ease > 0) speed = clamp(off * 3.4, -CAMERA.turn, CAMERA.turn) * ease;
      } else {
        // Nobody to fight: drift behind the runner
        const v = Math.hypot(who.vx, who.vz), off = v > 2 ? angleDelta(yaw, Math.atan2(who.vx, who.vz)) : 0;
        if (Math.abs(off) > 0.35 && Math.abs(off) < 2.5) speed = clamp(off * 0.9, -0.95, 0.95);
      }
      if (guest) speed += 0.05;
    }
    spin = follow(spin, speed, 9, real);
    if (!hands) yaw += spin * real;
    else spin = 0;

    // How far: three enemies close by need more room
    let near = 0;
    for (const u of frame.units) if (u.on && u !== who && u.form === 'fighter' && (frame.match.ffa || u.team !== who.team) && Math.hypot(u.x - who.x, u.z - who.z) < CAMERA.crowd.near) near++;
    crowd = follow(crowd, near >= CAMERA.crowd.count && !bird ? 1 : 0, 1.5, real);
    push = Math.max(0, push - real * 1.7);
    swoop = Math.max(0, swoop - real / 1.5);
    const c = CAMERA.chicken, grown = 1 + Math.max(0, (who.size || 1) - 1) * 0.6, open = smooth(swoop);
    let want = bird ? mix(c.distance[0], c.distance[1], p) : mix(mix(CAMERA.distance[0], CAMERA.distance[1], p), mix(CAMERA.crowd.distance[0], CAMERA.crowd.distance[1], p), crowd) * grown;
    want *= 1 + open * 0.75 - Math.sin(Math.min(1, push) * Math.PI) * 0.2;
    const lean = bird ? c.pitch : mix(mix(CAMERA.pitch[0], CAMERA.pitch[1], p), CAMERA.crowd.pitch, crowd), auto = lean + open * 0.35;
    // By hand the height stays where it was put, afterwards it goes back slowly
    if (byHand < 0.02 || fresh) pitch = follow(pitch, auto, fresh ? 99 : 2.4, real);
    else if (!hands) pitch = follow(pitch, auto, 1.2, real);

    const quick = fresh ? 99 : 14;
    at.x = follow(at.x, who.x, quick, real);
    at.z = follow(at.z, who.z, quick, real);
    at.y = follow(at.y, height + who.y * 0.5, fresh ? 99 : 9, real);
    // The picture leans a little towards the enemy, so that both of us are in it
    let lx = 0, lz = 0;
    if (foe?.on) {
      const dx = foe.x - who.x, dz = foe.z - who.z, d = Math.hypot(dx, dz);
      if (d > 0.5) (lx = (dx / d) * Math.min(1.5, d * 0.16)), (lz = (dz / d) * Math.min(1.5, d * 0.16));
    }
    lead.x = follow(lead.x, lx, 2.2, real);
    lead.z = follow(lead.z, lz, 2.2, real);

    const flat = Math.cos(pitch) * want, up = Math.sin(pitch) * want, free = Math.max(CAMERA.least, backRoom(frame.match.arena, at.x, at.y, at.z, yaw, flat, up));
    room = free < room ? follow(room, free, room > 90 ? 999 : 26, real) : follow(room, free, 3.2, real);
    if (room > free + 0.6) room = free + 0.6;
    // Little room: the camera looks over the shoulder from above, further ahead and with a wider lens instead of into my neck
    const tight = clamp(1 - room / Math.max(1, flat), 0, 1), t = tight * tight, dx = Math.sin(yaw), dz = Math.cos(yaw), low = bird ? 1.5 : 2.35, share = flat > 0 ? clamp(room / flat, 0, 1) : 1;
    const high = mix(up, Math.max(low, up * share), t), ahead = 1.5 * t;
    eye.set(at.x + lead.x * share - dx * room, Math.max(0.3, at.y + high), at.z + lead.z * share - dz * room);
    aim.set(at.x + lead.x * share + dx * ahead, at.y + (bird ? 0.1 : 0.12) - 0.35 * t, at.z + lead.z * share + dz * ahead);
    apply(mix(CAMERA.fov[0], CAMERA.fov[1], p) + 11 * t * (1 - p * 0.5), real);
    offset(0, 0);
    first = false;
  }

  return {
    get yaw() {
      return yaw;
    },
    set yaw(value) {
      yaw = value;
    },
    get pitch() {
      return pitch;
    },
    look(dx, dy) {
      if (!dx && !dy) return;
      hands = CAMERA.hands;
      byHand = 1;
      yaw = angleDelta(0, yaw - dx);
      pitch = clamp(pitch + dy, 0.06, 1.12);
    },
    /** kind 'ready': a new round begins, the camera comes down from above */
    snap(kind) {
      first = true;
      last.t = 9;
      if (kind === 'ready') swoop = 1;
    },
    shake: (k) => void (k > 0 && camFx()?.shake?.(Math.min(1, k) * power())),
    kick: (k = 0.3) => void camFx()?.punch?.(V.set(0, -1, 0), 0.22 * k * power()),
    punch(vx, vz) {
      const v = Math.hypot(vx, vz);
      if (v < 0.5) return;
      camFx()?.punch?.(V.set(vx / v, 0.15, vz / v), Math.min(0.55, v * 0.03) * power());
      camFx()?.fovKick?.(4 * power());
    },
    push(k = 1) {
      push = Math.max(push, k);
      camFx()?.fovKick?.(-5 * k * power());
    },
    finale(victim, by) {
      Object.assign(last, { t: 0, victim, by });
    },
    /** For pictures: a fixed place. hold(null) gives the camera back */
    hold: (value) => void (held = value),
    update(frame, dt, real = dt) {
      sceneT += real;
      if (held) {
        eye.set(...held.eye);
        aim.set(...held.aim);
        blend = 1;
        fov = held.fov ?? 50;
        apply(fov, 0);
        yaw = Math.atan2(aim.x - eye.x, aim.z - eye.z);
        offset(0, 0);
        return;
      }
      const who = frame.watch;
      if (frame.screen !== 'play' || !who) return lineup(frame, real);
      view.on = false;
      const { phase } = frame.match;
      if (phase === 'intro' && intro(frame, who, real)) return;
      if (last.t < 1.35 && finale(frame, real)) return;
      last.t += real;
      if ((phase === 'end' || phase === 'over' || phase === 'draft') && winner(frame, real)) return;
      chase(frame, who, real);
    },
  };
}
const FULL = { x0: 0, y0: 0, x1: 1, y1: 1 };
