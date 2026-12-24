// move.js: the body. One function moves the local player (in the page) and every bot (in the
// room), so both obey the same walls, steps and speeds. No DOM, no three.js, no state of its own.
//
// Exports:
//   newBody(x, y, z) -> body        feet at (x, y, z), standing still
//   stepBody(world, body, cmd, dt)  moves the body by dt seconds (any frame rate; split inside)
//   bodyHeight(body) -> number      2.0 standing .. 1.5 crouched (BODY_H .. BODY_H_CROUCH)
//   bodyEyeY(body) -> number        world height of the eye: feet + 1.55 standing .. + 0.97 crouched
//
// cmd = { mx, mz, yaw, jump, crouch, sprint, ads, scale }
//   mx      strafe, right is +1 (-1..1)         mz   forward is +1 (-1..1)
//   yaw     the frame mx and mz are in: forward = (-sin yaw, 0, -cos yaw), right = (cos yaw, 0, -sin yaw)
//   jump    true while the key is down (the body jumps on the press, not on the hold)
//   crouch  true while the body should be crouched     sprint   true while sprint is asked for
//   ads     true while aiming                           scale    top-speed factor, default 1 (weapon
//           Mobility / SPEED_REF, armour, lean, limp, a hard landing ...; 0 holds the body still)
//   Any field may be missing or not a number: it then counts as 0 / false / 1 for scale.
//
// body (flat plain JSON, safe to keep in the match state):
//   x, y, z      feet               vx, vy, vz   velocity, m/s
//   on           1 on the ground, 0 in the air
//   cr           0 standing .. 1 crouched (CROUCH_TIME to cross; standing up waits for head room)
//   land         on the step it lands: the speed it hit the ground with (> 0); otherwise 0
//   fell         on the step it lands: how far it fell, from the highest point; otherwise 0
//   stepped      height the feet were lifted (+) or let down (-) over an edge in this step: a camera
//                subtracts it from its own offset and lets that offset die away. Ramps and stairs are
//                followed exactly and do not count.
//   spr          1 while sprint really is in effect      surf   SURF_* id under the feet
//   jh, jb, ct, sl, jmp, pk, gk   private (jump key, jump buffer, coyote time, sprint lock, in a jump,
//                                 highest point of the fall, kind of ground)
//
// How it moves (numbers in const.js; the walking model is Unreal's CharacterMovement, because the
// camera and the weapons of the original game are tuned to its velocities):
//   * On the ground with input: the velocity is turned toward the input by friction and gains
//     ACCEL_GROUND up to the top speed. Without input, or above the top speed, it loses
//     FRICTION_GROUND * speed + BRAKE_GROUND per second. So: no sliding on ice, no instant stops.
//   * Top speed: SPEED_WALK; SPEED_SPRINT when sprint is asked, the body is on the ground, pushes
//     forward (mz > 0.5), is neither aiming nor crouched, and SPRINT_LOCK has passed since landing;
//     SPEED_CROUCH crouched; aiming multiplies by SPEED_ADS / SPEED_WALK; all times cmd.scale.
//   * In the air: no friction; input steers with AIR_CONTROL of the ground acceleration and never
//     adds speed beyond the walking speed (a running jump keeps the run's speed).
//   * A jump clears JUMP_HEIGHT; together with the step rule a body gets onto anything up to
//     JUMP_HEIGHT + STEP_H (1.3 m). A crouched body jumps only where it has room to stand, and
//     stands up as it jumps.
//   * Walls, steps, edges: see the rules at the top of world.js. The body slides along walls (and,
//     as in Unreal, pushing slantwise into a wall still gives the full top speed along it), walks
//     kerbs and ramps without leaving the ground, drops off anything it walks over the edge of, and
//     never passes a wall whatever dt is (it moves in pieces of at most 1/60 s and 0.2 m).
//   * A body put down where it does not fit (a start too near a crate, or in a gap narrower than
//     itself) is pushed out by its next steps, and can be walked out of the gap.
//   * The same input gives the same path at any frame rate: the velocity always advances in steps
//     of 1/720 s, and landing, walking off an edge and meeting a wall are placed inside the step,
//     not at its end.
//   * Not here: vaulting and climbing, slide, lean, prone, roll, the hard landing and the limp of
//     the original. They belong to whoever drives the body, through cmd.scale, body.land and
//     body.fell, or by placing the body itself (it is plain data).

import {
  BODY_R, BODY_H, BODY_H_CROUCH, EYE_H, EYE_H_CROUCH, STEP_H, CROUCH_TIME, GRAVITY, JUMP_SPEED, FALL_SPEED_MAX,
  JUMP_BUFFER, COYOTE_TIME, SPRINT_LOCK, SPEED_WALK, SPEED_SPRINT, SPEED_CROUCH, SPEED_ADS,
  ACCEL_GROUND, BRAKE_GROUND, FRICTION_GROUND, AIR_CONTROL
} from './const.js';
import { worldNear, worldGround, worldCeiling, worldBlocked, worldProbe, WORLD_EPS, SOLID_RAMP } from './world.js';

const MOVE_SUB_DT = 1 / 60;        // longest piece of time moved at once
const MOVE_SUB_DIST = 0.2;         // longest piece of ground moved at once: well under BODY_R, so the
                                   // middle of the body never reaches the far side of a thin wall
const MOVE_MICRO = 720;            // velocity steps per second: 1/60 and 1/144 are both whole numbers of them
const MOVE_DT_MAX = 0.25;          // a longer stall is not caught up
const MOVE_GUARD = 400;            // most pieces in one call
const MOVE_ITERS = 10;             // passes of pushing out of walls
const MOVE_PEN_TOL = 0.001;        // overlap left after those passes that sends the body back where it was;
                                   // a body is "in a wall" only when it overlaps one by more than this
const MOVE_TOUCH = 1e-6;           // a body this close to a wall it met is still at it
const MOVE_SAME_WALL = 0.999;      // two pushes whose directions agree this well came from one wall
// The floor can fall away this much in one piece of ground and still be walked (the falling-away
// edge of a surface is that steep); a bigger drop is a fall.
const MOVE_SNAP = MOVE_SUB_DIST * STEP_H / BODY_R + 0.005;
const MOVE_SCALE_MAX = 10;
const MOVE_AIM = SPEED_ADS / SPEED_WALK;
const MOVE_IDLE = { mx: 0, mz: 0, yaw: 0, jump: false, crouch: false, sprint: false, ads: false, scale: 1 };

export function newBody(x, y, z) {
  return {
    x, y, z, vx: 0, vy: 0, vz: 0, on: 1, cr: 0, land: 0, fell: 0, stepped: 0, spr: 0, surf: 0,
    jh: 0, jb: 0, ct: 0, sl: 0, jmp: 0, pk: y, gk: 0,
  };
}

export function bodyHeight(b) {
  return BODY_H + (BODY_H_CROUCH - BODY_H) * b.cr;
}

export function bodyEyeY(b) {
  return b.y + EYE_H + (EYE_H_CROUCH - EYE_H) * b.cr;
}

function move_canStand(w, b) {
  return !worldBlocked(w, worldNear(w, b.x - BODY_R, b.z - BODY_R, b.x + BODY_R, b.z + BODY_R), b.x, b.y, b.z, BODY_R, BODY_H);
}

// What the last worldGround answer stood on: 0 a flat top, 1 the slope of a ramp, 2 the
// falling-away edge of something.
function move_groundKind(w) {
  return w.gch ? 2 : (w.gi >= 0 && w.sb[w.gi] === SOLID_RAMP ? 1 : 0);
}

// The feet follow the floor from y0 to y1. Between two points of a ramp that is walking; over an
// edge it is a step the camera should smooth.
function move_follow(w, b, y0, y1) {
  const kind = move_groundKind(w);
  const d = y1 - y0;
  if (d !== 0 && !((b.gk === 1 || kind === 1) && b.gk !== 2 && kind !== 2)) b.stepped += d;
  b.gk = kind;
  b.surf = w.gi >= 0 ? w.ss[w.gi] : w.groundSurf;
}

function move_land(w, b, speed) {
  b.on = 1;
  const hit = speed > 0.01 ? speed : 0.01;
  if (hit > b.land) b.land = hit;
  const fell = b.pk - b.y;
  if (fell > b.fell) b.fell = fell;
  b.ct = COYOTE_TIME;
  b.sl = SPRINT_LOCK;
  b.jmp = 0;
  b.vy = 0;
  b.gk = move_groundKind(w);
  b.surf = w.gi >= 0 ? w.ss[w.gi] : w.groundSurf;
}

// Advances the velocity by h and moves x, z along it (walls come after). Unreal's CalcVelocity,
// taken in steps of 1/720 s so that the result does not depend on the frame rate.
// wn > 0: the piece is being gone through again, now that the walls it runs into are known
// (wp holds wn of them as nx, nz, d). From the moment the body is at such a wall, the speed into
// it is taken away at every step of the velocity, not once at the end of the piece: what is left
// along the wall is then the same however long the pieces are.
function move_drive(b, h, grounded, input, dirx, dirz, amount, top, wp, wn) {
  let vx = b.vx;
  let vz = b.vz;
  const maxIn = top * amount;
  const sp0 = Math.sqrt(vx * vx + vz * vz);
  let coast = false;
  if (!input) {
    coast = sp0 === 0 || (!grounded && wn === 0);
  } else if (wn === 0) {
    // Already going the way and at the speed asked: nothing changes.
    const cross = vx * dirz - vz * dirx;
    const dot = vx * dirx + vz * dirz;
    if (cross < 1e-9 && cross > -1e-9 && dot > 0) {
      if (grounded) {
        coast = sp0 > maxIn - 1e-9 && sp0 < maxIn + 1e-9;
        if (coast) {
          vx = dirx * maxIn;
          vz = dirz * maxIn;
        }
      } else {
        coast = sp0 > maxIn - 1e-9;
      }
    }
  }
  if (coast) {
    b.vx = vx;
    b.vz = vz;
    b.x += vx * h;
    b.z += vz * h;
    return;
  }

  const steps = Math.max(1, Math.ceil(h * MOVE_MICRO - 1e-6));
  const tau = h / steps;
  const turn = FRICTION_GROUND * tau < 1 ? FRICTION_GROUND * tau : 1;
  const gain = ACCEL_GROUND * amount * (grounded ? 1 : AIR_CONTROL) * tau;
  let x = b.x;
  let z = b.z;
  for (let m = 0; m < steps; m++) {
    const ox = vx;
    const oz = vz;
    let sp = Math.sqrt(vx * vx + vz * vz);
    if (grounded) {
      const over = sp > maxIn * 1.005;
      if (!input || over) {
        if (sp > 0) {
          let ns = sp - (FRICTION_GROUND * sp + BRAKE_GROUND) * tau;
          if (ns < 0) ns = 0;
          // still pushing the way it goes: slow down to the top speed, not below it
          if (input && ns < maxIn && ox * dirx + oz * dirz > 0) ns = maxIn;
          const f = ns / sp;
          vx *= f;
          vz *= f;
          sp = ns;
        }
      } else {
        vx -= (vx - dirx * sp) * turn;
        vz -= (vz - dirz * sp) * turn;
        sp = Math.sqrt(vx * vx + vz * vz);
      }
    }
    if (input) {
      const lim = sp > maxIn * 1.005 ? sp : maxIn;
      vx += dirx * gain;
      vz += dirz * gain;
      const ns = Math.sqrt(vx * vx + vz * vz);
      if (ns > lim) {
        const f = lim / ns;
        vx *= f;
        vz *= f;
      }
    }
    for (let k = 0; k < wn; k++) {
      const nx = wp[k * 3];
      const nz = wp[k * 3 + 1];
      if (x * nx + z * nz < wp[k * 3 + 2] + MOVE_TOUCH) {
        const vn = vx * nx + vz * nz;
        if (vn < 0) {
          vx -= vn * nx;
          vz -= vn * nz;
        }
      }
    }
    x += (ox + vx) * 0.5 * tau;
    z += (oz + vz) * 0.5 * tau;
  }
  b.vx = vx;
  b.vz = vz;
  b.x = x;
  b.z = z;
}

// Pushes the body out of every wall among the first n solids of world.cand and takes the speed
// into each wall away. Returns the largest push of its last pass: 0 when the body came to rest
// clear of everything, more when two walls would not let it (a tight corner). Leaves in world.wp
// and world.wn the walls it pushed out of (the last two different ones), as lines through the
// place the body ended at.
function move_walls(w, n, b, y, bh) {
  const cand = w.cand;
  const wp = w.wp;
  let wn = 0;
  const sd = w.sd;
  const sb = w.sb;
  const q = w.q;
  const lo = y + STEP_H + WORLD_EPS;
  const hi = y + bh - WORLD_EPS;
  let x = b.x;
  let z = b.z;
  let vx = b.vx;
  let vz = b.vz;
  let worst = 0;
  for (let pass = 0; pass < MOVE_ITERS; pass++) {
    worst = 0;
    for (let k = 0; k < n; k++) {
      const i = cand[k];
      const o = i * 8;
      if (sd[o + 4] >= hi) continue;
      if (sb[i] !== SOLID_RAMP && sd[o + 5] <= lo) continue;
      const pen = BODY_R - worldProbe(w, i, x, z);
      if (pen <= 1e-9 || q[1] <= lo) continue;
      x += q[2] * pen;
      z += q[3] * pen;
      const vn = vx * q[2] + vz * q[3];
      if (vn < 0) {
        vx -= vn * q[2];
        vz -= vn * q[3];
      }
      if (pen > worst) worst = pen;
      let slot = -1;
      for (let s = 0; s < wn; s++) {
        if (wp[s * 3] * q[2] + wp[s * 3 + 1] * q[3] > MOVE_SAME_WALL) slot = s;
      }
      if (slot < 0) {
        if (wn < 2) {
          slot = wn++;
        } else {
          wp[0] = wp[3];
          wp[1] = wp[4];
          slot = 1;
        }
      }
      wp[slot * 3] = q[2];
      wp[slot * 3 + 1] = q[3];
    }
    if (worst === 0) break;
  }
  for (let s = 0; s < wn; s++) wp[s * 3 + 2] = wp[s * 3] * x + wp[s * 3 + 1] * z;
  w.wn = wn;
  b.x = x;
  b.z = z;
  b.vx = vx;
  b.vz = vz;
  return worst;
}

export function stepBody(w, b, cmd, dt) {
  b.land = 0;
  b.fell = 0;
  b.stepped = 0;
  if (!(dt > 0)) return;
  let left = dt < MOVE_DT_MAX ? dt : MOVE_DT_MAX;
  const c = cmd || MOVE_IDLE;

  // The command, made safe: it may have crossed a network.
  let mx = +c.mx || 0;
  let mz = +c.mz || 0;
  if (mx > 1) mx = 1; else if (mx < -1) mx = -1;
  if (mz > 1) mz = 1; else if (mz < -1) mz = -1;
  let yaw = +c.yaw || 0;
  if (!(yaw > -1e6 && yaw < 1e6)) yaw = 0;
  let scale = c.scale === undefined || c.scale === null ? 1 : (+c.scale || 0);
  if (scale < 0) scale = 0; else if (scale > MOVE_SCALE_MAX) scale = MOVE_SCALE_MAX;
  let amount = Math.sqrt(mx * mx + mz * mz);
  const input = amount > 0.01 && scale > 0;
  let dirx = 0;
  let dirz = 0;
  if (input) {
    const sy = Math.sin(yaw);
    const cy = Math.cos(yaw);
    dirx = (cy * mx - sy * mz) / amount;
    dirz = (-sy * mx - cy * mz) / amount;
    if (amount > 1) amount = 1;
  }
  const wantCrouch = c.crouch ? 1 : 0;
  const ads = c.ads ? 1 : 0;
  const sprintAsk = c.sprint && !ads && !wantCrouch && mz > 0.5 && input;
  const jump = c.jump ? 1 : 0;
  if (jump && !b.jh) b.jb = JUMP_BUFFER;
  b.jh = jump;
  let sprint = false;

  let guard = MOVE_GUARD;
  while (left > 1e-9 && guard-- > 0) {
    let h = left < MOVE_SUB_DT ? left : MOVE_SUB_DT;

    if (b.jb > 0 && (b.on || b.ct > 0)) {
      if (b.cr > 0 && !move_canStand(w, b)) {
        b.jb = 0;                    // no room to rise: the press is lost
      } else {
        b.vy = JUMP_SPEED;
        b.on = 0;
        b.jb = 0;
        b.ct = 0;
        b.jmp = 1;
        b.pk = b.y;
      }
    }
    const wasOn = b.on;

    // Top speed for this piece. The crouch is taken at the middle of the piece, so that the
    // speed during a crouch does not depend on how long the pieces are.
    const cr0 = b.cr;
    const crGoal = wasOn ? wantCrouch : (wantCrouch && !b.jmp && cr0 > 0 ? 1 : 0);
    let crMid = cr0 + (crGoal > cr0 ? 0.5 : crGoal < cr0 ? -0.5 : 0) * h / CROUCH_TIME;
    if (crMid < 0) crMid = 0; else if (crMid > 1) crMid = 1;
    sprint = sprintAsk && wasOn === 1 && b.sl <= 0 && crMid < 0.25;
    let top = sprint ? SPEED_SPRINT : SPEED_WALK;
    if (SPEED_CROUCH < top) top += (SPEED_CROUCH - top) * crMid;
    if (ads) top *= MOVE_AIM;
    top *= scale;

    const spNow = Math.sqrt(b.vx * b.vx + b.vz * b.vz);
    const spMax = input && top * amount > spNow ? top * amount : spNow;
    if (spMax * h > MOVE_SUB_DIST) h = MOVE_SUB_DIST / spMax;

    const bh = BODY_H + (BODY_H_CROUCH - BODY_H) * cr0;
    const sx = b.x;
    const sz = b.z;
    const reach = spMax * h + BODY_R + 0.05;
    let n = worldNear(w, sx - reach, sz - reach, sx + reach, sz + reach);
    let y = b.y;
    let vy = b.vy;

    if (!wasOn) {
      // Up or down first, where the body is.
      let nvy = vy - GRAVITY * h;
      let ny;
      if (nvy < -FALL_SPEED_MAX) {
        nvy = -FALL_SPEED_MAX;
        ny = y + (vy + nvy) * 0.5 * h;
      } else {
        ny = y + vy * h - 0.5 * GRAVITY * h * h;
      }
      if (vy > 0) {
        const top2 = worldCeiling(w, n, sx, sz, y + bh, BODY_R);
        if (ny + bh > top2) {
          ny = top2 - bh;
          if (ny < y) ny = y;
          nvy = 0;
        }
      }
      const s = worldGround(w, n, sx, sz, y + STEP_H, BODY_R);
      if (ny <= s) {
        // It lands inside this piece: end the piece at the moment of landing, and let the rest
        // of the time be walked, so the landing spot does not depend on the frame rate.
        let th = 0;
        if (y > s) {
          th = (vy + Math.sqrt(vy * vy + 2 * GRAVITY * (y - s))) / GRAVITY;
          if (th > h) th = h; else if (th < 0) th = 0;
        }
        h = th;
        y = s;
        b.y = y;
        move_land(w, b, GRAVITY * th - vy);
        vy = 0;
      } else {
        y = ny;
        vy = nvy;
        if (y > b.pk) b.pk = y;
      }
    }

    // Then along the ground, and out of the walls.
    const v0x = b.vx;
    const v0z = b.vz;
    move_drive(b, h, wasOn === 1, input, dirx, dirz, amount, top, w.wp, 0);
    let pen = move_walls(w, n, b, y, bh);
    if (w.wn > 0 && pen <= MOVE_PEN_TOL) {
      // It ran into something. Now that it is known what, go through the piece again (see move_drive).
      b.x = sx;
      b.z = sz;
      b.vx = v0x;
      b.vz = v0z;
      move_drive(b, h, wasOn === 1, input, dirx, dirz, amount, top, w.wp, w.wn);
      pen = move_walls(w, n, b, y, bh);
    }
    if (pen > MOVE_PEN_TOL && !worldBlocked(w, n, sx, y, sz, BODY_R - MOVE_PEN_TOL, bh)) {
      // A corner too tight to stand in: stay where the piece began, which was free. A body that
      // was put down inside something has no such place: it keeps where the pushing left it and
      // so works its way out over the next pieces.
      b.x = sx;
      b.z = sz;
      b.vx = 0;
      b.vz = 0;
    }
    const far = reach - BODY_R - 0.01;
    if (b.x - sx > far || sx - b.x > far || b.z - sz > far || sz - b.z > far) {
      n = worldNear(w, b.x - BODY_R - 0.05, b.z - BODY_R - 0.05, b.x + BODY_R + 0.05, b.z + BODY_R + 0.05);
    }

    let used = h;
    if (b.on) {
      const s2 = worldGround(w, n, b.x, b.z, y + STEP_H, BODY_R);
      if (y - s2 <= MOVE_SNAP) {
        // The floor is there: follow it, unless it lifts the head into a ceiling.
        if (s2 > y + 1e-9 && s2 + bh > worldCeiling(w, n, b.x, b.z, y + bh, BODY_R) + WORLD_EPS) {
          b.x = sx;
          b.z = sz;
          b.vx = 0;
          b.vz = 0;
        } else {
          move_follow(w, b, y, s2);
          y = s2;
        }
      } else {
        // The floor ends inside this piece. Find where (the same place at any frame rate): lo is
        // the last part of the piece with floor under it, hi the first without. The body walks
        // to hi, just past the edge, and the rest of the time is a fall.
        const ex = b.x - sx;
        const ez = b.z - sz;
        let lo = 0;
        let hi = 1;
        for (let k = 0; k < 7; k++) {
          const mid = (lo + hi) * 0.5;
          if (y - worldGround(w, n, sx + ex * mid, sz + ez * mid, y + STEP_H, BODY_R) <= MOVE_SNAP) lo = mid; else hi = mid;
        }
        vy = 0;
        b.pk = y;
        if (lo > 0) {
          const len = Math.sqrt(ex * ex + ez * ez);
          const back = len > 0.02 / lo ? 0.02 / len : lo;
          // how fast the floor was taking the feet down just before it ended: the fall goes on from that
          const g2 = worldGround(w, n, sx + ex * (lo - back), sz + ez * (lo - back), y + STEP_H, BODY_R);
          const g = worldGround(w, n, sx + ex * lo, sz + ez * lo, y + STEP_H, BODY_R);
          if (back * h > 1e-9 && g < g2) vy = (g - g2) / (back * h);
          b.pk = w.gch ? w.gtop : g;
          move_follow(w, b, y, g);
          y = g;
        }
        b.x = sx + ex * hi;
        b.z = sz + ez * hi;
        b.vx = v0x + (b.vx - v0x) * hi;
        b.vz = v0z + (b.vz - v0z) * hi;
        used = h * hi;
        b.on = 0;
        b.ct = COYOTE_TIME;
        b.jmp = 0;
      }
    } else {
      // In the air: the move may have carried the feet onto something.
      const s2 = worldGround(w, n, b.x, b.z, y + STEP_H, BODY_R);
      if (y <= s2) {
        if (s2 > y + 1e-9 && s2 + bh > worldCeiling(w, n, b.x, b.z, y + bh, BODY_R) + WORLD_EPS) {
          b.x = sx;
          b.z = sz;
          b.vx = 0;
          b.vz = 0;
        } else {
          b.stepped += s2 - y;
          y = s2;
          b.y = y;
          move_land(w, b, -vy);
          vy = 0;
        }
      }
    }
    b.y = y;
    b.vy = vy;

    // Stance, where the body now is: going down is always possible, coming up needs head room.
    let crTo = b.on ? wantCrouch : (wantCrouch && !b.jmp && b.cr > 0 ? 1 : 0);
    if (crTo < b.cr && !move_canStand(w, b)) crTo = 1;
    if (crTo !== b.cr) {
      const dc = used / CROUCH_TIME;
      b.cr = crTo > b.cr ? (b.cr + dc < crTo ? b.cr + dc : crTo) : (b.cr - dc > crTo ? b.cr - dc : crTo);
    }

    if (b.on) {
      b.ct = COYOTE_TIME;
      if (b.sl > 0) b.sl = b.sl > used ? b.sl - used : 0;
    } else if (b.ct > 0) {
      b.ct = b.ct > used ? b.ct - used : 0;
    }
    if (b.jb > 0) b.jb = b.jb > used ? b.jb - used : 0;
    left -= used;
  }
  b.spr = sprint && b.on ? 1 : 0;
}
