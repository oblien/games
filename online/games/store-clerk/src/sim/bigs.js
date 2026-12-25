// Fridge, piano, cake, statue: one handle at each end, two clerks who have to agree. life says where it goes and pays for it.
import { CS, HOLD } from '../protocol.js';
import { BIGS } from '../data/goods.js';
import { TUNE } from '../data/tune.js';
import { collide, turnTo } from './body.js';
import { fact } from './emit.js';
import { clerkOf, mem, nextId } from './state.js';
import { letGo, stumble } from './people.js';

const B = TUNE.big;
/** Where a carrier stands: side -1 is a, 1 is b */
export const handleSpot = (b, side) => {
  const out = BIGS[b.k].size[0] / 2 + 0.42;
  return { x: b.x + Math.cos(b.yaw) * out * side, z: b.z - Math.sin(b.yaw) * out * side };
};
/** The free handle closest to a point: 'a' | 'b' | null */
export function freeHandle(b, x, z) {
  const p = handleSpot(b, -1), q = handleSpot(b, 1), da = b.a < 0 ? Math.hypot(p.x - x, p.z - z) : 99, db = b.b < 0 ? Math.hypot(q.x - x, q.z - z) : 99;
  return da === 99 && db === 99 ? null : da <= db ? 'a' : 'b';
}
/** Two-person objects. goal: where the painted outline is. @returns {import('../protocol.js').Big} */
export function addBig(S, k, x, z, goal) {
  const b = { id: nextId(S, 'big'), k, x, z, yaw: 0, lean: 0, a: -1, b: -1, goal, vx: 0, vz: 0, tilts: 0, tiltT: 0, by: -1 };
  S.bigs.push(b);
  fact(S, 'bigNew', { big: b.id, k, x, z });
  return b;
}
export function removeBig(S, id) {
  const b = S.bigs.find((o) => o.id === id);
  if (!b) return;
  for (const c of S.clerks) if (c.hold?.k === HOLD.BIG && c.hold.a === id) letGo(S, c);
  S.bigs = S.bigs.filter((o) => o !== b);
}
export function takeBig(S, c, b) {
  const side = freeHandle(b, c.x, c.z);
  if (!side || c.hold) return false;
  b[side] = c.id;
  c.hold = { k: HOLD.BIG, a: b.id };
  c.st = CS.BIG;
  c.stT = 0;
  c.f = (c.f + 1) & 7;
  Object.assign(mem(c), { last: null, ex: 0, ez: 0, lunge: 0 });
  fact(S, 'take', { by: c.id, t: -1, big: b.id, from: 'floor', x: b.x, z: b.z });
  return true;
}
export function stepBigs(S, dt) {
  for (const c of S.clerks) if (c.st === CS.BIG && !S.bigs.some((b) => (b.a === c.id || b.b === c.id) && c.hold?.k === HOLD.BIG && c.hold.a === b.id)) letGo(S, c), c.st === CS.BIG && ((c.st = CS.WALK), (c.f = (c.f + 1) & 7));
  for (const b of S.bigs) {
    const crew = [];
    for (const side of ['a', 'b']) {
      const c = b[side] >= 0 ? clerkOf(S, b[side]) : null;
      if (b[side] >= 0 && !(c && c.st === CS.BIG && c.hold?.k === HOLD.BIG && c.hold.a === b.id)) b[side] = -1;
      else if (c) crew.push([c, side === 'a' ? -1 : 1, S.inputs[c.id]?.m ?? [0, 0]]);
    }
    b.vx ??= 0;
    b.vz ??= 0;
    if (S.t > (b.tiltT ?? 0)) b.tilts = 0;
    b.lean = Math.max(0, b.lean - dt * 0.6);
    let wx = 0, wz = 0;
    if (crew.length === 2) {
      wx = ((crew[0][2][0] + crew[1][2][0]) / 2) * B.two;
      wz = ((crew[0][2][1] + crew[1][2][1]) / 2) * B.two;
      // Pulling in different directions turns it around.
      const ax = Math.cos(b.yaw), az = -Math.sin(b.yaw), dx = crew[1][2][0] - crew[0][2][0], dz = crew[1][2][1] - crew[0][2][1];
      const twist = dx * -az + dz * ax; // across the axis: b pulls one way, a the other
      b.yaw -= twist * 1.3 * dt;
    } else if (crew.length === 1) {
      const [c, side, m] = crew[0];
      wx = m[0] * B.one;
      wz = m[1] * B.one;
      if (Math.hypot(m[0], m[1]) > 0.2) b.yaw = turnTo(b.yaw, side < 0 ? Math.atan2(-m[1], m[0]) + Math.PI : Math.atan2(-m[1], m[0]), 1.2 * dt);
      void c;
    }
    const ease = 1 - Math.exp(-6 * dt);
    b.vx += (wx - b.vx) * ease;
    b.vz += (wz - b.vz) * ease;
    if (!crew.length) (b.vx = 0), (b.vz = 0);
    const speed = Math.hypot(b.vx, b.vz);
    b.x += b.vx * dt;
    b.z += b.vz * dt;
    const hit = collide(b, B.r, S.core.fixed ?? S.core.solids);
    b.x = Math.max(0.6, Math.min(S.layout.w - 0.6, b.x));
    b.z = Math.max(0.6, Math.min(S.layout.d - 0.6, b.z));
    const into = Math.max(hit & 1 ? Math.abs(b.vx) : 0, hit & 2 ? Math.abs(b.vz) : 0);
    if (hit & 1) b.vx = 0;
    if (hit & 2) b.vz = 0;
    if (crew.length && into > B.bump * 0.85) lean(S, b, crew[0][0].id);
    void speed;
    for (const [c, side] of crew) {
      const p = handleSpot(b, side);
      c.vx = (p.x - c.x) * 10;
      c.vz = (p.z - c.z) * 10;
      c.x += (p.x - c.x) * Math.min(1, 14 * dt);
      c.z += (p.z - c.z) * Math.min(1, 14 * dt);
      collide(c, TUNE.walk.r * 0.8, S.core.fixed ?? S.core.solids);
      c.yaw = turnTo(c.yaw, Math.atan2(b.x - c.x, b.z - c.z), 10 * dt);
      if (Math.hypot(p.x - c.x, p.z - c.z) > 1.3) letGo(S, c); // stuck behind a corner
    }
  }
}
/** A bump tilts it. Two tilts within two seconds and it is on the floor. */
export function lean(S, b, by = -1) {
  if (S.t < (b.leanAt ?? 0)) return;
  b.leanAt = S.t + 450;
  b.tilts = (b.tilts ?? 0) + 1;
  b.tiltT = S.t + B.tiltFor * 1000;
  b.lean = Math.min(1, b.tilts * 0.5);
  if (by >= 0) b.by = by;
  fact(S, 'lean', { big: b.id, x: b.x, z: b.z, by });
  if (b.tilts < 2) return;
  b.tilts = 0;
  b.lean = 1;
  const crew = S.clerks.filter((c) => c.hold?.k === HOLD.BIG && c.hold.a === b.id);
  for (const c of crew) letGo(S, c), stumble(S, c, 0.7);
  b.vx = b.vz = 0;
  fact(S, 'bigDrop', { big: b.id, k: b.k, x: b.x, z: b.z, by });
}
