// How a villager moves. Pure: the host runs it for everybody, each client runs it for its own villager.
import { BODY, SHOVE, TICK } from '../data/rules.js';
import { BIG, VILLAGERS } from '../data/villagers.js';
import { SPAN } from '../data/seasons.js';
import { loadSpeed } from './state.js';
import { WHO } from './ground.js';

/** Share of the running speed the stick controls in each mode. Missing modes: no control. */
export const CONTROL = Object.freeze({ go: 1, mow: 0.6, shout: 0.55, throw: 0.7, wave: 1, cheer: 1, sulk: 0.8, serve: 1, shiver: 1, stumble: 0.3, dance: BIG.gusle.slow, dash: 0 });
/** Modes a client predicts by itself. In all others it shows what the host says. */
export const PREDICTED = Object.freeze(new Set([...Object.keys(CONTROL), 'lunge', 'slide']));
const GUST_PEAK = SPAN.gustFar / ((SPAN.gustPush / 1000) * (2 / Math.PI));

const turnTo = (yaw, want, k) => {
  const d = Math.atan2(Math.sin(want - yaw), Math.cos(want - yaw));
  return yaw + d * k;
};
/** Metres per second this villager reaches with the stick fully pushed */
export function topSpeed(b, surface) {
  const talent = VILLAGERS[b.v]?.mods ?? {};
  let v = BODY.run * (talent.speed ?? 1) * loadSpeed(b.load, b.n, talent) * (CONTROL[b.mode] ?? 0) * (b.pace ?? 1);
  if (surface === 'gully') v *= 0.6;
  return v;
}

/**
 * One step. Changes x, z, up, yaw and velocities, and only these modes: lunge and dash end, a step onto a cliff becomes a slide,
 * a slide or a flight ends lying down. Everything else is decided by the simulation.
 * @param {import('./state.js').Body} b
 * @param {{x:number,z:number}} stick @param {number} dt seconds @param {number} now ms
 * @param {{ground:import('./ground.js').Ground, moving:import('./ground.js').Moving, el:any}} world
 */
export function moveBody(b, stick, dt, now, world) {
  const { ground, moving, el } = world, talent = VILLAGERS[b.v]?.mods ?? {};
  if ((b.mode === 'lunge' || b.mode === 'dash') && now >= b.until) b.mode = 'go';
  if (b.mode === 'air') {
    b.vy -= BODY.gravity * dt;
    b.up += b.vy * dt;
    b.x += b.vx * dt;
    b.z += b.vz * dt;
    ground.push(b, BODY.radius, b.up > 1 ? WHO.air : WHO.body, moving);
    if (b.up <= 0 && b.vy < 0) {
      b.up = b.vy = 0;
      b.mode = ground.onCliff(b.x, b.z) ? 'slide' : 'down';
      b.until = Math.max(b.until, now + 250);
    }
    return;
  }
  const surface = ground.surface(b.x, b.z, el), mag = Math.min(1, Math.hypot(stick.x, stick.z));
  if (surface === 'cliff' && b.mode !== 'lifted' && b.mode !== 'slide') b.mode = 'slide';
  if (b.mode === 'slide') {
    if (surface !== 'cliff') {
      b.mode = 'down';
      b.until = now + BODY.slideDownMs;
    } else {
      const s = ground.slope(b.x, b.z);
      const n = Math.hypot(s.x, s.z) || 1;
      b.vx += (s.x / n) * BODY.cliffPull * dt + stick.x * 2 * dt;
      b.vz += (s.z / n) * BODY.cliffPull * dt;
      b.yaw = turnTo(b.yaw, Math.atan2(b.vx, b.vz), 0.2);
    }
  } else if (b.mode === 'lunge') {
    const v = SHOVE.lunge / (SHOVE.lungeMs / 1000);
    b.vx = Math.sin(b.yaw) * v;
    b.vz = Math.cos(b.yaw) * v;
  } else if (b.mode === 'dash') {
    if (mag > 0.2) b.yaw = turnTo(b.yaw, Math.atan2(stick.x, stick.z), 1 - Math.exp(-4 * dt));
    b.vx = Math.sin(b.yaw) * BIG.dash.speed;
    b.vz = Math.cos(b.yaw) * BIG.dash.speed;
  } else if (b.mode === 'float' && el) {
    const f = ground.brookAt(b.x, b.z);
    b.vx += (f.fx * 2.5 - b.vx) * Math.min(1, 4 * dt);
    b.vz += (f.fz * 2.5 - b.vz) * Math.min(1, 4 * dt);
  } else {
    const top = topSpeed(b, surface) * mag, k = 1 - Math.exp(-(surface === 'ice' ? BODY.gripIce : BODY.grip) * dt);
    const dx = mag ? stick.x / mag : 0, dz = mag ? stick.z / mag : 0;
    b.vx += (dx * top - b.vx) * k;
    b.vz += (dz * top - b.vz) * k;
    if (mag > 0.08 && top > 0) b.yaw = turnTo(b.yaw, Math.atan2(dx, dz), 1 - Math.exp(-BODY.turn * dt));
  }
  let x = b.vx, z = b.vz;
  // Gusts push everybody who walks or carries a tower. Standing still helps, Baba Stana does not care.
  if (el?.gust > 0 && !talent.steady && (mag > 0.1 || b.n >= 4) && b.mode !== 'lifted' && !moving?.calm?.some((c) => Math.hypot(b.x - c.x, b.z - c.z) < c.r)) x += el.gust * GUST_PEAK;
  b.x += x * dt;
  b.z += z * dt;
  const hit = ground.push(b, BODY.radius, WHO.body, moving);
  if (hit && b.mode === 'dash') b.until = Math.min(b.until, now);
}
export const STEP = 1 / TICK;
