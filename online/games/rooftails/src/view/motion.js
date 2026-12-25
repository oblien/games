// How furniture moves. Pure functions of time, so a frozen clock gives the same picture twice and tests need no browser.
// A pose is { x, y, z, yaw, roll, pitch, sx, sy } around the middle of the base. Innocents, decoys and hiders use exactly the same code.
import { KINDS, PATROL } from '../core/tables.js';

const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
/** Seconds each movement takes */
export const LENGTH = { pop: 0.42, settle: 0.24, hop: 0.36, late: 0.46, twitch: 0.55, wobble: 0.62, squash: 0.5, fly: 0.42, slide: 0.34 };
/** How high a hop goes, by class. Small things fly, a wardrobe barely clears the floor. */
export const HOP = { tiny: 0.24, small: 0.19, medium: 0.15, large: 0.11, huge: 0.08 };
export const WADDLE = { lift: 0.06, roll: (7 * Math.PI) / 180 };

/** When does the wave of a stomp reach a thing? Host ms */
export const hopTime = (when, metres) => when + (PATROL.stomp.delay + PATROL.stomp.perMetre * metres) * 1000;

/** One effect at time t (seconds since it began) added to pose p. Returns false when it is over. */
export function applyMove(p, move, t, kind) {
  const k = KINDS[kind], length = LENGTH[move.type];
  if (t < 0) return true;
  if (t >= length) return false;
  const u = t / length, squash = (s) => {
    p.sy *= s;
    p.sx *= 1 / Math.sqrt(Math.max(0.2, s));
  };
  if (move.type === 'pop') {
    // Squash to 60 %, pop to 112 %, settle.
    const s = u < 0.22 ? 1 - 0.4 * smooth(u / 0.22) : u < 0.55 ? 0.6 + 0.52 * smooth((u - 0.22) / 0.33) : 1 + 0.12 * Math.cos(((u - 0.55) / 0.45) * Math.PI * 1.5) * (1 - (u - 0.55) / 0.45);
    p.sy *= s;
    p.sx *= u < 0.55 ? 1 + (1 - s) * 0.45 : 1 - (s - 1) * 0.5;
  } else if (move.type === 'settle') squash(1 - 0.075 * Math.sin(u * Math.PI) * (1 - u * 0.4));
  else if (move.type === 'hop' || move.type === 'late') {
    const h = HOP[k.cls] * (move.type === 'late' ? 1.25 : 1), crouch = 0.16, land = 0.82;
    if (u < crouch) squash(1 - 0.13 * smooth(u / crouch));
    else if (u < land) {
      const v = (u - crouch) / (land - crouch);
      p.y += h * 4 * v * (1 - v);
      squash(1 + 0.07 * Math.sin(v * Math.PI));
      p.roll += (move.type === 'late' ? 0.2 : 0.05) * Math.sin(v * Math.PI * 2) * (move.side ?? 1);
    } else squash(1 - 0.15 * Math.sin(((u - land) / (1 - land)) * Math.PI));
  } else if (move.type === 'twitch') {
    const e = Math.sin(u * Math.PI) * (1 - u * 0.3);
    p.roll += Math.sin(t * 46) * 0.075 * e;
    p.yaw += Math.sin(t * 38 + 1) * 0.05 * e;
    p.y += Math.abs(Math.sin(t * 46)) * 0.012 * e;
  } else if (move.type === 'wobble') {
    // Tips away from the water and swings back.
    const e = Math.exp(-5.2 * t) * Math.cos(t * 17) * Math.min(1, (length - t) / 0.12), a = (0.3 / (0.55 + k.h)) * (move.power ?? 1);
    p.pitch += a * e * move.back;
    p.roll += a * e * move.aside;
  } else if (move.type === 'squash') {
    const s = 1 - 0.34 * Math.exp(-7 * t) * Math.cos(t * 24) * Math.min(1, t / 0.03) * Math.min(1, (length - t) / 0.1);
    squash(s);
  } else if (move.type === 'fly') {
    // Swatted: an arc from where it was, turning over itself.
    const v = 1 - (1 - u) ** 1.4;
    p.x += (move.from[0] - move.to[0]) * (1 - v);
    p.z += (move.from[2] - move.to[2]) * (1 - v);
    p.y += (move.from[1] - move.to[1]) * (1 - v) + 0.42 * 4 * u * (1 - u);
    p.pitch += Math.PI * 2 * smooth(u) * (move.side ?? 1);
  } else if (move.type === 'slide') {
    const v = smooth(u);
    p.x += (move.from[0] - move.to[0]) * (1 - v);
    p.z += (move.from[2] - move.to[2]) * (1 - v);
    p.y += (move.from[1] - move.to[1]) * (1 - v) + 0.09 * 4 * u * (1 - u);
    p.roll += Math.sin(u * Math.PI * 3) * 0.08;
  }
  return true;
}

/** Tiptoeing furniture. amount 0..1 fades the paws in and out, step = distance walked in steps. */
export function applyWaddle(p, amount, step, act) {
  if (amount <= 0) return;
  p.y += WADDLE.lift * amount + Math.abs(Math.sin(step * Math.PI)) * 0.022 * amount;
  p.roll += Math.sin(step * Math.PI) * WADDLE.roll * amount * (act === 'air' ? 0.3 : 1);
  p.pitch += (act === 'run' ? 0.075 : act === 'air' ? -0.1 : 0.03) * amount;
}

/** Column-major 4x4: move, yaw, tilt around the base, squash */
export function writePose(out, o, p) {
  const cy = Math.cos(p.yaw), sy = Math.sin(p.yaw), cx = Math.cos(p.pitch), sx = Math.sin(p.pitch), cz = Math.cos(p.roll), sz = Math.sin(p.roll);
  out[o] = (cy * cz + sy * sx * sz) * p.sx;
  out[o + 1] = cx * sz * p.sx;
  out[o + 2] = (cy * sx * sz - sy * cz) * p.sx;
  out[o + 4] = (sy * sx * cz - cy * sz) * p.sy;
  out[o + 5] = cx * cz * p.sy;
  out[o + 6] = (sy * sz + cy * sx * cz) * p.sy;
  out[o + 8] = sy * cx * p.sx;
  out[o + 9] = -sx * p.sx;
  out[o + 10] = cy * cx * p.sx;
  out[o + 12] = p.x;
  out[o + 13] = p.y;
  out[o + 14] = p.z;
  out[o + 3] = out[o + 7] = out[o + 11] = 0;
  out[o + 15] = 1;
}
