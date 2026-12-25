// How bodies move. The player's page and the host run exactly these functions, so a prediction is the truth most of the time.
// Ported from the original (class T2, moteur 34233 to 34384): same acceleration, coasting, turning and wall sliding.
// Directions as in three.js cameras: yaw 0 looks along -z. forward = (-sin yaw cos pitch, sin pitch, -cos yaw cos pitch).
import { FISH, RAM, SHARK, CEIL } from '../tune.js';
import { clamp, damp, smooth, wrap } from './reef.js';

const N = { x: 0, y: 1, z: 0 };
/**
 * @typedef {{yaw:number, pitch:number, fwd:number, side:number, up:number, sprint:boolean}} Want  view direction and thumbs, -1..1
 * @typedef {{x:number,y:number,z:number,vx:number,vy:number,vz:number,yaw:number,pitch:number,breath:number,winded:boolean,
 *   ram:number,rx:number,ry:number,rz:number}} Body
 */
export const speedOf = (b) => Math.hypot(b.vx, b.vy, b.vz);
export const forward = (yaw, pitch, out) => { const c = Math.cos(pitch); out.x = -Math.sin(yaw) * c; out.y = Math.sin(pitch); out.z = -Math.cos(yaw) * c; return out; };

/** One step of a small fish. load: pearls on the string. push: current, metres per second. aim: point the dash bends towards. */
export function swimFish(b, want, dt, reef, R, load = 0, push = null, aim = null) {
  if (b.ram > 0) {
    b.ram -= dt;
    if (aim) bend(b, aim, RAM.turn * dt);
    b.vx = b.rx * RAM.speed; b.vy = b.ry * RAM.speed; b.vz = b.rz * RAM.speed;
    if (b.ram <= 0) { b.vx *= 0.45; b.vy *= 0.45; b.vz *= 0.45; }
  } else {
    const cy = Math.cos(want.yaw), sy = Math.sin(want.yaw), cp = Math.cos(want.pitch), sp = Math.sin(want.pitch);
    let x = -sy * cp * want.fwd + cy * want.side, y = sp * want.fwd + want.up, z = -cy * cp * want.fwd - sy * want.side, u = Math.hypot(x, y, z);
    if (u > 1) { x /= u; y /= u; z /= u; u = 1; }
    if (!want.sprint) b.winded = false;
    const sprint = want.sprint && u > 0.3 && b.breath > 0 && !b.winded;
    b.breath = clamp(b.breath + (sprint ? -dt / FISH.breath : dt / FISH.recover));
    if (b.breath <= 0) b.winded = true;
    const speed = (sprint ? FISH.sprint : FISH.cruise) * (1 - FISH.load * load), k = 1 - Math.exp(-(u > 0.05 ? (sprint ? FISH.dash : FISH.accel) : FISH.coast) * dt);
    b.vx += (x * speed - b.vx) * k; b.vy += (y * speed - b.vy) * k; b.vz += (z * speed - b.vz) * k;
  }
  drift(b, dt, reef, R, FISH.body, push);
  face(b, dt, 9, 7.5);
}

/** A body nobody steers: tumbling after a hit. */
export function tumble(b, dt, reef, R, body = FISH.body) {
  const k = Math.exp(-2.6 * dt);
  b.vx *= k; b.vy *= k; b.vz *= k; b.ram = 0;
  drift(b, dt, reef, R, body, null);
}

/** One step of the shark: it always swims where it looks and turns slowly. */
export function swimShark(b, want, dt, reef, R, T = SHARK) {
  const lunge = b.ram > 0;
  if (lunge) b.ram -= dt;
  const max = (lunge ? T.lungeTurn ?? T.turn : T.turn) * dt;
  b.yaw = wrap(b.yaw + clamp(wrap(want.yaw - b.yaw), -max, max));
  b.pitch = clamp(b.pitch + clamp(clamp(want.pitch, -1, 1) - b.pitch, -max * 0.8, max * 0.8), -1, 1);
  forward(b.yaw, b.pitch, N);
  const speed = lunge ? T.lunge : T.cruise * clamp(want.fwd, 0, 1), k = 1 - Math.exp(-(lunge ? 9 : 3) * dt);
  b.vx += (N.x * speed - b.vx) * k; b.vy += (N.y * speed - b.vy) * k; b.vz += (N.z * speed - b.vz) * k;
  drift(b, dt, reef, R, T.body, null);
}

function drift(b, dt, reef, R, body, push) {
  b.x += (b.vx + (push?.x ?? 0)) * dt; b.y += (b.vy + (push?.y ?? 0)) * dt; b.z += (b.vz + (push?.z ?? 0)) * dt;
  const d = Math.hypot(b.x, b.z), out = smooth(R - 0.9, R + 0.4, d);
  if (out > 0) {
    b.vx -= (b.x / d) * out * 9 * dt; b.vz -= (b.z / d) * out * 9 * dt;
    if (d > R + 0.5) { b.x *= (R + 0.5) / d; b.z *= (R + 0.5) / d; }
  }
  const high = smooth(CEIL - 0.7, CEIL + 0.3, b.y);
  if (high > 0) { b.vy -= high * 9 * dt; if (b.y > CEIL + 0.3) b.y = CEIL + 0.3; }
  for (let n = 0; n < 3; n++) {
    const e = reef.dist(b.x, b.y, b.z);
    if (e >= body) break;
    reef.normal(b.x, b.y, b.z, N);
    const a = b.vx * N.x + b.vy * N.y + b.vz * N.z, s = body - e;
    b.x += N.x * s; b.y += N.y * s; b.z += N.z * s;
    if (a < 0) { b.vx -= N.x * a * 1.05; b.vy -= N.y * a * 1.05; b.vz -= N.z * a * 1.05; }
  }
}
function face(b, dt, speed, most) {
  const p = speedOf(b);
  if (p < 0.12) return;
  const yaw = Math.abs(b.vy) / p > 0.94 ? b.yaw : Math.atan2(-b.vx, -b.vz), turn = wrap(yaw - b.yaw) * (1 - Math.exp(-speed * dt));
  b.yaw = wrap(b.yaw + clamp(turn, -most * dt, most * dt));
  b.pitch = damp(b.pitch, clamp(Math.asin(clamp(b.vy / p, -1, 1)), -1.15, 1.15) * smooth(0.1, 0.5, p), 7, dt);
}
/** Turn the dash direction towards a point by at most max radians */
export function bend(b, aim, max) {
  let x = aim.x - b.x, y = aim.y - b.y, z = aim.z - b.z;
  const L = Math.hypot(x, y, z) || 1; x /= L; y /= L; z /= L;
  const a = Math.acos(clamp(x * b.rx + y * b.ry + z * b.rz, -1, 1));
  if (a < 1e-3) return;
  const t = Math.min(1, max / a);
  x = b.rx + (x - b.rx) * t; y = b.ry + (y - b.ry) * t; z = b.rz + (z - b.rz) * t;
  const M = Math.hypot(x, y, z) || 1;
  b.rx = x / M; b.ry = y / M; b.rz = z / M;
}
