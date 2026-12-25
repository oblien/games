// Your own body. Moves at once with the same rules the Locals use, then listens to the host for four things only:
// a warp (jump there and say so), a shove, being held, and what your status allows.
import { newBody, stepBody, stepCar, stepDragon, modsOf, shove, put, mountUp, modeOf } from '../core/body.js';
import { NOBODY, stamp } from '../core/protocol.js';
import { arcOf } from '../core/arc.js';
import { footing } from '../rules/island.js';
import { seat as carSeat, garage, carAt, seatPlayer, dismount } from '../rules/drive.js';
import { followCar } from '../rules/ride.js';
import { onDragon } from '../rules/dragon-lands.js';

export const HANDS = 1.55;

export function createSelf() {
  const p = newBody(), mods = {}, arc = {};
  const press = { grab: 0, prank: 0 };
  let ack = 0, pushed = -1, held = false, flew = false;

  /** @param {import('../core/types.js').Intent} want  @param {any} v { st, fest, event, field, world, actor(i), id, lookup, now, dt } */
  function step(want, v) {
    const { st, dt, now } = v;
    if (!st) return;
    if (st.warp && st.warp.n !== ack) {
      ack = st.warp.n;
      put(p, st.warp.x, st.warp.y, st.warp.z, st.warp.yaw);
      if (v.event?.who.includes(v.slot)) mountUp(p, v.event.ride, v.event.mounts?.[v.slot] ?? 0);
      self.onWarp?.(st.warp);
    }
    if (st.push && st.push.n !== pushed) {
      if (pushed !== -1 || st.push) shove(p, st.push);
      pushed = st.push.n;
      self.onShove?.(st.push);
    }
    const x0 = p.x, y0 = p.y, z0 = p.z;
    const fly = arcOf(v.fest?.fly, v.slot, now, arc);
    self.arc = !!fly;
    if (fly) {
      Object.assign(p, { x: fly.x, y: fly.y, z: fly.z, yaw: fly.yaw, vy: 0, kx: 0, kz: 0, vehicle: -1, dragon: -1, flying: false, glide: false, grounded: false });
      flew = true;
    } else if (st.holder !== NOBODY) {
      const h = v.actor(st.holder);
      held = true;
      if (h) Object.assign(p, { x: h.x, y: h.y + HANDS, z: h.z, vy: 0, kx: 0, kz: 0, grounded: false, glide: false });
    } else {
      if (held || flew) {
        held = flew = false;
        p.grounded = false;
      }
      modsOf(st, v.fest?.twist, v.event?.rules, mods);
      if (!v.event?.ride) followSeat(v);
      for (let rest = Math.min(dt, 0.25); rest > 1e-5; rest -= 1 / 60) {
        const h = Math.min(rest, 1 / 60);
        if (p.vehicle >= 0 && !p.rider) self.trick = stepCar(p, want, mods, h, v.field, v.traffic ?? []);
        else if (p.vehicle >= 0) {
          const car = v.actor(v.driverSlot);
          if (car) followCar(p, { ...car, vehicle: p.vehicle, speed: car.speed, steer: car.car?.steer ?? 0 });
        } else if (onDragon(p)) stepDragon(p, want, mods, h, v.field);
        else {
          self.beforeStep?.(p);
          stepBody(p, want, mods, h, v.field);
        }
        self.afterStep?.(p);
        want.jump = false;
      }
    }
    if (dt > 0) {
      p.vx = clip((p.x - x0) / dt, 48);
      p.vz = clip((p.z - z0) / dt, 48);
      if (p.vehicle < 0 && !onDragon(p) && !p.flying && p.grounded) p.vy = 0;
    }
    if (want.aim !== undefined) p.aim = want.aim;
    if (want.pitch !== undefined) p.pitch = want.pitch;
    if (want.yaw !== undefined && p.vehicle < 0 && !onDragon(p)) p.yaw = want.yaw;
    p.fire = !!want.fire;
    p.emote = want.emote ?? 0;
    if (want.grab) press.grab = (press.grab + 1) & 7;
    if (want.prank) press.prank = (press.prank + 1) & 7;
    self.fell = Math.max(0, y0 - p.y);
  }
  /** On the island the car somebody sits in follows the world document. */
  function followSeat(v) {
    const fleet = v.world.fleet ?? garage, k = carSeat(fleet, v.id);
    if (k >= 0 && p.vehicle !== k) {
      const car = carAt(fleet[k], k, v.lookup);
      seatPlayer(p, car, k);
    } else if (k < 0 && p.vehicle >= 0) dismount(p, v.field);
    if (k >= 0) {
      p.rider = fleet[k].rider === v.id;
      v.driverSlot = p.rider ? v.slotOf(fleet[k].driver) : -1;
    } else p.rider = false;
  }
  const clip = (n, m) => (n > m || n < -m || !Number.isFinite(n) ? 0 : n);

  const self = {
    body: p, step, press,
    arc: false,
    trick: -1,
    /** The frame for the network. */
    motion: (now) => ({
      t: stamp(now), ack, mode: self.arc ? 'arc' : modeOf(p), x: p.x, y: p.y, z: p.z, yaw: p.yaw, aim: p.aim, pitch: p.pitch,
      vx: p.vx ?? 0, vy: p.vy, vz: p.vz ?? 0, grounded: p.grounded, fire: p.fire, armed: p.armed, boost: p.boost > 0, cast: p.cast, busy: !!p.busy,
      grab: press.grab, prank: press.prank, emote: p.emote,
      car: p.vehicle >= 0 ? { id: p.vehicle, steer: p.steer, slip: p.slip, brake: !!p.brake, throttle: 0 } : null, dragon: onDragon(p) ? p.dragon : null,
    }),
    ground: (field) => footing(field, p.x, p.z, p.y),
    /** Island only: go somewhere at once (journal, map). */
    travel(x, y, z, yaw) {
      put(p, x, y, z, yaw);
      self.onWarp?.({ x, y, z, yaw });
    },
    /** @type {null|((w:any)=>void)} */ onWarp: null,
    /** @type {null|((w:any)=>void)} */ onShove: null,
    /** @type {null|((p:any)=>void)} */ beforeStep: null,
    /** @type {null|((p:any)=>void)} */ afterStep: null,
  };
  return self;
}
