// How a body moves: cats, wings, and furniture on paws. The same code predicts your own cat and drives bots on the host.
import { clamp } from './math.js';
import { CATS, HIDER, KINDS } from './tables.js';

export const GRAVITY = 17.6;
const COYOTE = 0.11, BUFFER = 0.15, GROUND = 46, AIR = 17;

/**
 * @typedef {{x:number,y:number,z:number,vx:number,vy:number,vz:number,yaw:number,ground:boolean,air:number,want:number,glide:number,flap:boolean,safe:[number,number,number]}} Body
 *   air = seconds since the ground, want = jump buffer, glide = seconds of wings left, flap = wings are open
 */
/** @returns {Body} */
export const createBody = (x = 0, y = 0, z = 0, yaw = 0) => ({ x, y, z, vx: 0, vy: 0, vz: 0, yaw, ground: true, air: 0, want: 0, glide: HIDER.burst.glide, flap: false, safe: [x, y, z] });

/**
 * Movement numbers of a cat or a disguise.
 * @param {'hider'|'patrol'|'ghost'} role @param {number} kind -1 for a cat @param {number} boost 1 = normal speed
 */
export function tuning(role, kind = -1, boost = 1) {
  if (kind < 0) {
    const c = CATS[role];
    return { walk: c.walk * boost, run: c.run * boost, jump: c.jump, r: c.r, h: c.h, wings: role === 'hider' };
  }
  const k = KINDS[kind];
  return { walk: k.walk * boost, run: k.run * boost, jump: k.jump, r: clamp((k.w + k.d) / 4, 0.13, 0.45), h: k.h, wings: false };
}

/**
 * Advance a body by dt seconds.
 * @param {Body} b changed in place
 * @param {{x:number, z:number, run?:boolean, jump?:boolean, hold?:boolean}} cmd world direction with length 0..1. jump = pressed now, hold = still down
 * @param {ReturnType<typeof tuning> & {skip?:number|Set<number>, flat?:boolean}} t skip = own prop id. flat: furniture does not block (ghost in the yard)
 * @returns {{jumped:boolean, landed:number, flapped:boolean, fell:boolean, support:any}} landed = impact speed. fell = dropped out of the map and was put back
 */
export function moveBody(b, cmd, dt, space, t) {
  const out = { jumped: false, landed: 0, flapped: false, fell: false, support: null };
  const mag = Math.min(1, Math.hypot(cmd.x, cmd.z)), top = (b.flap ? HIDER.burst.speed : cmd.run ? t.run : t.walk) * mag;
  const wx = mag ? (cmd.x / Math.hypot(cmd.x, cmd.z)) * top : 0, wz = mag ? (cmd.z / Math.hypot(cmd.x, cmd.z)) * top : 0;
  const pull = (b.ground ? GROUND : AIR) * dt, dx = wx - b.vx, dz = wz - b.vz, d = Math.hypot(dx, dz), k = d > pull ? pull / d : 1;
  b.vx += dx * k;
  b.vz += dz * k;

  b.want = cmd.jump ? BUFFER : Math.max(0, b.want - dt);
  if (b.want > 0 && (b.ground || b.air < COYOTE) && b.vy <= 0.01) {
    b.vy = Math.sqrt(2 * GRAVITY * t.jump);
    b.ground = false;
    b.air = COYOTE;
    b.want = 0;
    out.jumped = true;
  } else if (cmd.jump && t.wings && !b.ground && !b.flap && b.glide > 0.2) {
    b.flap = out.flapped = true;
    b.vy = Math.max(b.vy, HIDER.burst.up);
    b.want = 0;
  }
  if (b.flap) {
    b.glide -= dt;
    if (b.glide <= 0 || (!cmd.hold && b.vy < 0 && b.air > 0.5)) b.flap = false;
  }

  space.slide(b, b.vx * dt, b.vz * dt, { r: t.r, h: t.h, skip: t.skip, solidProps: !t.flat });
  if (!b.ground) {
    b.air += dt;
    b.vy = Math.max(b.flap ? -HIDER.burst.fall : -22, b.vy - GRAVITY * dt);
  }
  const s = space.support(b.x, b.z, b.y, t.r * 0.6, { reach: b.ground ? 0.2 : 0.06, skip: t.skip });
  out.support = s;
  if (b.ground) {
    if (s && b.y - s.y < 0.28) {
      b.y = s.y;
      b.vy = 0;
    } else {
      b.ground = false;
      b.air = 0;
      b.vy = 0;
    }
  } else {
    let y = b.y + b.vy * dt;
    if (b.vy > 0) {
      const roof = space.ceiling(b.x, b.z, b.y + t.h, t.r, t.skip);
      if (y + t.h > roof) {
        y = Math.max(b.y, roof - t.h);
        b.vy = 0;
      }
    } else if (s && y <= s.y) {
      out.landed = -b.vy;
      y = s.y;
      b.vy = 0;
      b.ground = true;
      b.flap = false;
      b.air = 0;
    }
    b.y = y;
  }
  if (b.ground && s?.tag === 'roof') {
    // Roofs shed cats: slide to the nearest edge.
    const i = s.item, ex = i.w / 2 - Math.abs(b.x - i.x), ez = i.d / 2 - Math.abs(b.z - i.z), v = 4.5 * dt;
    if (ex < ez) b.x += b.x < i.x ? -v : v;
    else b.z += b.z < i.z ? -v : v;
  }
  if (b.ground && s && s.tag !== 'roof') {
    b.glide = Math.min(HIDER.burst.glide, b.glide + (dt * HIDER.burst.glide) / HIDER.burst.every);
    if (s.tag === 'floor') b.safe = [b.x, b.y, b.z];
  }
  if (b.y < space.layout.killY) {
    [b.x, b.y, b.z] = b.safe;
    b.vx = b.vy = b.vz = 0;
    b.ground = true;
    b.flap = false;
    out.fell = true;
  }
  return out;
}
