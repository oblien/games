// The worm: one head that moves, and a body that is nothing but the path of that head. No DOM, no three.js, same code on every page.
// Axes: y up, forward = (sin yaw, cos yaw), right = (-cos yaw, sin yaw). Steering right lowers yaw. along = metres behind the mouth.
import { WORM as W } from '../tune.js';

export const MODE = { CRUISE: 0, WIND: 1, LUNGE: 2, TIRED: 3, STUN: 4 };
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const N = W.keep;

/**
 * @typedef {{id:number,x:number,z:number,yaw:number,v:number,steer:number,off:number,vy:number,s:number,mode:number,left:number,diving:number,
 *   buckAt:number,temper:number,rider:number,prey:number,grips:number,gripT:number,kickT:number,quiet:number,top:number,px:Float32Array,pz:Float32Array,po:Float32Array}} Worm
 *   off: height above its normal place in the sand, negative is buried. s: metres travelled. left: seconds left in this mode. rider: slot or -1. top: newest path point.
 */
/** @returns {Worm} */
export function createWorm(id, x, z, yaw) {
  const w = { id, x, z, yaw, v: W.cruise, steer: 0, off: 0, vy: 0, s: N * W.step + 100, mode: 0, left: 0, diving: 0, buckAt: 0, temper: 0, rider: -1, prey: -1, grips: 3, gripT: 0, kickT: 0, quiet: 3, top: 0, px: new Float32Array(N), pz: new Float32Array(N), po: new Float32Array(N) };
  layStraight(w);
  return w;
}
export function layStraight(w) {
  w.top = Math.floor(w.s / W.step);
  for (let k = 0; k < N; k++) {
    const i = w.top - k, d = w.s - i * W.step;
    putPoint(w, i, w.x - Math.sin(w.yaw) * d, w.z - Math.cos(w.yaw) * d, 0);
  }
}
export function putPoint(w, i, x, z, off) {
  const k = ((i % N) + N) % N;
  w.px[k] = x;
  w.pz[k] = z;
  w.po[k] = off;
}
/** The head was at s0 and is now at w.s: write the path points in between. Also used to lay the path from snapshots. */
export function layPath(w, s0, x0, z0, o0) {
  const last = Math.floor(w.s / W.step);
  for (let i = Math.floor(s0 / W.step) + 1; i <= last; i++) {
    const t = (i * W.step - s0) / Math.max(1e-6, w.s - s0);
    putPoint(w, i, x0 + (w.x - x0) * t, z0 + (w.z - z0) * t, o0 + (w.off - o0) * t);
  }
  w.top = last;
}

/** Centre line at path position s (metres travelled). Fills and returns out {x, z, off}. */
export function pathAt(w, s, out) {
  if (s >= w.s) {
    const d = s - w.s;
    out.x = w.x + Math.sin(w.yaw) * d;
    out.z = w.z + Math.cos(w.yaw) * d;
    out.off = w.off;
    return out;
  }
  const f = Math.max(w.top - N + 2, s / W.step), i = Math.min(w.top, Math.floor(f)), a = ((i % N) + N) % N;
  let bx, bz, bo, t;
  if (i >= w.top) (bx = w.x), (bz = w.z), (bo = w.off), (t = (s - i * W.step) / Math.max(1e-6, w.s - i * W.step));
  else {
    const b = (a + 1) % N;
    (bx = w.px[b]), (bz = w.pz[b]), (bo = w.po[b]), (t = f - i);
  }
  out.x = w.px[a] + (bx - w.px[a]) * t;
  out.z = w.pz[a] + (bz - w.pz[a]) * t;
  out.off = w.po[a] + (bo - w.po[a]) * t;
  return out;
}
export const bodyAt = (w, along, out) => pathAt(w, w.s - along, out);

const P = { x: 0, z: 0, off: 0 }, Q = { x: 0, z: 0, off: 0 }, C = { x: 0, z: 0, off: 0 };
/** How fast the back rises under somebody at path position s while the worm moves with v. Above BACK.rise you need to hold on. */
export function liftAt(w, s, v) {
  return ((pathAt(w, s + 0.6, P).off - pathAt(w, s - 0.6, Q).off) / 1.2) * v;
}
/** Bend of the body at path position s in radians per metre, positive when it turns right. */
export function bendAt(w, s) {
  pathAt(w, s - 3, P);
  pathAt(w, s, C);
  pathAt(w, s + 3, Q);
  return -wrap(Math.atan2(Q.x - C.x, Q.z - C.z) - Math.atan2(C.x - P.x, C.z - P.z)) / 3;
}
/**
 * A place on the skin. ang 0 is the top, positive to the right when you look at the head. ground: (x, z) => height.
 * Fills out {x, y, z, nx, ny, nz, yaw, pitch}. Climbers, saddle and tail use this, so everybody sits on his own picture of the worm.
 */
export function skinAt(w, along, ang, ground, out, lift = 0) {
  const s = w.s - along;
  pathAt(w, s, C);
  pathAt(w, s + 1.2, P);
  pathAt(w, s - 1.2, Q);
  const len = Math.max(0.001, Math.hypot(P.x - Q.x, P.z - Q.z)), fx = (P.x - Q.x) / len, fz = (P.z - Q.z) / len;
  const pitch = Math.atan(clamp((ground(P.x, P.z) + P.off - ground(Q.x, Q.z) - Q.off) / len, -1.6, 1.6));
  const r = radiusAt(along) + lift, side = Math.sin(ang) * r, up = Math.cos(ang) * r, sp = Math.sin(pitch), cp = Math.cos(pitch);
  out.x = C.x - fz * side - fx * up * sp;
  out.y = ground(C.x, C.z) + W.sit + C.off + up * cp;
  out.z = C.z + fx * side - fz * up * sp;
  out.nx = -fz * Math.sin(ang) - fx * Math.cos(ang) * sp;
  out.ny = Math.cos(ang) * cp;
  out.nz = fx * Math.sin(ang) - fz * Math.cos(ang) * sp;
  out.yaw = Math.atan2(fx, fz);
  out.pitch = pitch;
  return out;
}
/** Thickness: full to three quarters of the body, then a tail. The mouth bulges a little. */
export function radiusAt(along) {
  const t = clamp(along / W.length, 0, 1);
  return W.radius * (t < 0.7 ? 1 : Math.sqrt(Math.max(0.02, 1 - ((t - 0.7) / 0.3) ** 2)));
}
/** Closest place of the body to a point on the ground. Returns distance to the centre line and fills out {along, x, z, off, side}. side > 0: right of the body. */
export function nearestBody(w, x, z, out, from = 2, to = W.length - 3) {
  let best = 1e9, at = from;
  for (let a = from; a <= to; a += 3) {
    pathAt(w, w.s - a, C);
    const d = (C.x - x) ** 2 + (C.z - z) ** 2;
    if (d < best) (best = d), (at = a);
  }
  for (let a = Math.max(from, at - 2.5); a <= Math.min(to, at + 2.5); a += 0.5) {
    pathAt(w, w.s - a, C);
    const d = (C.x - x) ** 2 + (C.z - z) ** 2;
    if (d <= best) (best = d), (at = a), (out.x = C.x), (out.z = C.z), (out.off = C.off);
  }
  pathAt(w, w.s - at + 0.6, P);
  pathAt(w, w.s - at, C);
  out.along = at;
  out.x = C.x;
  out.z = C.z;
  out.off = C.off;
  out.side = -(x - C.x) * (P.z - C.z) + (z - C.z) * (P.x - C.x);
  return Math.sqrt(best);
}

/** Start something the rider asked for. Returns false when the worm cannot do it now. */
export function startBite(w, prey = -1) {
  if (w.mode !== MODE.CRUISE || Math.abs(w.off) > 0.5 || w.diving > 0) return false;
  w.prey = prey;
  w.mode = MODE.WIND;
  w.left = W.wind;
  return true;
}
export function startBuck(w) {
  if ((w.mode !== MODE.CRUISE && w.mode !== MODE.TIRED) || Math.abs(w.off) > 0.3 || w.buckAt > 0) return false;
  w.vy = W.buck;
  w.off = 0.01;
  w.buckAt = W.buckEvery;
  return true;
}
export function stun(w, seconds) {
  w.mode = MODE.STUN;
  w.left = seconds;
  w.v = 0;
  w.vy = Math.min(0, w.vy);
}

/**
 * One step. Deterministic, so every page can move the newest known worm on to the present.
 * @param {Worm} w
 * @param {{steer:number, dive:boolean, aim?:{x:number,z:number}|null}} reins steer 1 is hard right. aim: where the prey stands, only used while it winds up
 * @param {{radius:number, rocks:{x:number,z:number,gone:number}[]}} arena soft obstacles: cruising worms bend away from them, lunging worms do not
 */
export function stepWorm(w, reins, dt, arena) {
  const s0 = w.s, x0 = w.x, z0 = w.z, o0 = w.off;
  w.left -= dt;
  w.buckAt = Math.max(0, w.buckAt - dt);
  let speed = W.cruise, turn = W.turn;
  if (w.left <= 0) {
    if (w.mode === MODE.WIND) (w.mode = MODE.LUNGE), (w.left = W.lungeTime);
    else if (w.mode === MODE.LUNGE) (w.mode = MODE.TIRED), (w.left = W.tired);
    else if (w.mode === MODE.TIRED || w.mode === MODE.STUN) w.mode = MODE.CRUISE;
  }
  if (w.mode === MODE.LUNGE) (speed = W.lunge), (turn = W.lungeTurn);
  else if (w.mode === MODE.WIND) speed = W.windSpeed;
  else if (w.mode === MODE.TIRED) speed = W.tiredSpeed;
  else if (w.mode === MODE.STUN) (speed = 0), (turn = 0);
  let want = clamp(reins.steer || 0, -1, 1);
  if (w.mode === MODE.WIND && reins.aim) {
    // It smells its prey: the head follows by itself until the line is fixed
    const b = wrap(Math.atan2(reins.aim.x - w.x, reins.aim.z - w.z) - w.yaw);
    w.yaw = wrap(w.yaw + clamp(b * 8, -W.track, W.track) * dt);
    want = 0;
    turn = 0;
  }
  if (w.mode === MODE.CRUISE || w.mode === MODE.TIRED) want = clamp(want + avoid(w, arena), -1.25, 1.25);
  w.steer += clamp(want - w.steer, -dt * W.reins, dt * W.reins);
  // Up and down: free flight above the sand, a soft spring below it
  w.diving = reins.dive && w.mode !== MODE.STUN && w.mode !== MODE.LUNGE && w.off <= 0.01 ? Math.min(W.dive, w.diving + dt) : 0;
  if (w.off > 0) {
    w.vy -= W.gravity * dt;
    w.off += w.vy * dt;
    if (w.off <= 0) (w.off = 0), (w.vy = 0);
  } else if (w.diving > 0 && w.diving < W.dive) {
    w.vy += ((W.deep - w.off) * 9 - w.vy) * Math.min(1, dt * 7);
    w.off += w.vy * dt;
  } else if (w.off < 0) {
    w.vy += (-w.off * 7 - w.vy) * Math.min(1, dt * 7);
    w.off += w.vy * dt;
    if (w.off > -0.15) (w.off = 0), (w.vy = 0);
  }
  w.v += (speed - w.v) * (1 - Math.exp(-dt * (w.mode === MODE.LUNGE ? 8 : 3)));
  w.yaw = wrap(w.yaw - w.steer * turn * dt);
  w.x += Math.sin(w.yaw) * w.v * dt;
  w.z += Math.cos(w.yaw) * w.v * dt;
  w.s += w.v * dt;
  layPath(w, s0, x0, z0, o0);
}
/** Extra steering that keeps a cruising worm off rocks and cliffs. Returns -1.6 .. 1.6. */
function avoid(w, arena) {
  const fx = Math.sin(w.yaw), fz = Math.cos(w.yaw), rx = -fz, rz = fx;
  let push = 0;
  const out = Math.hypot(w.x, w.z), room = arena.radius - out, facing = out > 1 ? (w.x * fx + w.z * fz) / out : 0;
  if (room < 26 && facing > -0.3) push += (w.x * rx + w.z * rz > 0 ? -1 : 1) * clamp((26 - room) / 14, 0, 1.6) * clamp(facing + 0.5, 0, 1);
  for (const q of arena.rocks) {
    if (q.gone > 0) continue;
    const dx = q.x - w.x, dz = q.z - w.z, ahead = dx * fx + dz * fz, side = dx * rx + dz * rz;
    if (ahead > -2 && ahead < 26 && Math.abs(side) < 13) push += (side > 0 ? -1 : 1) * (1 - ahead / 30) * (1 - Math.abs(side) / 15) * 1.5;
  }
  return clamp(push, -1.6, 1.6);
}
