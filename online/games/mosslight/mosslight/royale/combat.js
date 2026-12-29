import { lift } from './deployment.js';
import { shotFrame } from './lag.js';
import { islandMotion, mounted } from './kinetics.js';
import { clamp, ground, obstruction, fits, floor, distance } from './map.js';
export const guns = [
  {
    name: 'Ember AR',
    type: 'Assault rifle',
    tag: 'AUTO',
    color: '#ff9934',
    mag: 30,
    time: 0.112,
    load: 1.75,
    damage: 23,
    range: 79,
    zoom: 1.75,
    kick: 0.013,
    spread: 0.017,
  },
  {
    name: 'Sprig',
    type: 'Sidearm',
    tag: 'SEMI',
    color: '#e4e9dc',
    mag: 12,
    time: 0.25,
    load: 1.18,
    damage: 27,
    range: 56,
    zoom: 1.5,
    kick: 0.022,
    spread: 0.018,
  },
  {
    name: 'Hornet',
    type: 'Submachine gun',
    tag: 'AUTO',
    color: '#59f1cd',
    mag: 36,
    time: 0.073,
    load: 1.4,
    damage: 16,
    range: 48,
    zoom: 1.48,
    kick: 0.008,
    spread: 0.027,
  },
  {
    name: 'Bramble',
    type: 'Pump shotgun',
    tag: 'PUMP',
    color: '#ff6260',
    mag: 6,
    time: 0.79,
    load: 2.1,
    damage: 13,
    range: 32,
    zoom: 1.35,
    kick: 0.056,
    spread: 0.078,
    pellets: 10,
  },
  {
    name: 'Kestrel',
    type: 'Sniper rifle',
    tag: 'BOLT',
    color: '#c299ff',
    mag: 5,
    time: 1.12,
    load: 2.42,
    damage: 88,
    range: 210,
    zoom: 4.7,
    kick: 0.066,
    spread: 0.013,
  },
  {
    name: 'Lynx',
    type: 'Marksman rifle',
    tag: 'SEMI',
    color: '#8cc8ff',
    mag: 16,
    time: 0.305,
    load: 1.95,
    damage: 45,
    range: 142,
    zoom: 2.9,
    kick: 0.024,
    spread: 0.011,
  },
];
export const makeSlot = (id) => ({ id, ammo: guns[id].mag, stock: guns[id].mag * 3 });
export const gunOf = (p) => guns[p.bag[p.slot].id];
export const eye = (p) => (p.slide > 0 ? 0.89 : p.crouch ? 1.13 : 1.64);
export const aimVector = (yaw, pitch) => ({
  x: Math.sin(yaw) * Math.cos(pitch),
  y: Math.sin(pitch),
  z: -Math.cos(yaw) * Math.cos(pitch),
});
export function cameraPose(p, yaw, pitch, aim, field) {
  const d = aimVector(yaw, pitch);
  const portrait = p.control.narrow;
  const riding = mounted(p);
  const sky = lift(p, field);
  const arm = riding
      ? (portrait ? 13 : 10.85) - aim * 4.8
      : ((portrait ? 5.55 : 4.55) + sky * 9) * (1 - aim),
    side = riding ? (portrait ? 1.18 : 2.08) * (1 - aim * 0.5) : (portrait ? 0.61 : 1.04) * (1 - aim),
    rise = riding ? 2.45 - aim * 0.84 : ((p.slide ? 0.95 : 0.79) + sky * 1.6) * (1 - aim);
  const a = Math.cos(yaw) * side - d.x * arm,
    b = rise - d.y * arm,
    c = Math.sin(yaw) * side - d.z * arm;
  const len = Math.hypot(a, b, c) || 0.001;
  const y = p.y + eye(p);
  const t =
    arm < 0.01
      ? 0
      : Math.max(
          0,
          (field?.obstruction || obstruction)(
            p.x,
            y,
            p.z,
            a / len,
            b / len,
            c / len,
            len + 0.16,
            true,
            undefined,
            Math.min(1, sky * 500),
          ) - 0.16,
        ) / len;
  return { x: p.x + t * a, y: y + t * b, z: p.z + t * c, d, near: len * t };
}
function orb(o, d, x, y, z, r) {
  const dx = x - o.x,
    dy = y - o.y,
    dz = z - o.z;
  const t = dx * d.x + dy * d.y + dz * d.z;
  const gap = r * r - (dx * dx + dy * dy + dz * dz - t * t);
  return t > 0 && gap >= 0 ? Math.max(0.02, t - Math.sqrt(gap)) : 1e5;
}
export function trace(list, shooter, o, d, range, state) {
  const block = {};
  let len = (state?.field?.obstruction || obstruction)(o.x, o.y, o.z, d.x, d.y, d.z, range, false, block),
    target = null,
    head = false;
  function strike(p, a, b) {
    if (Math.min(a, b) < len) {
      len = Math.min(a, b);
      target = p;
      head = a <= b;
    }
  }
  function dragon(p, y, k) {
    const u = Math.sin(p.yaw) * k,
      v = -Math.cos(p.yaw) * k;
    const ball = (ahead, rise, size, side = 0) =>
      orb(o, d, p.x + u * ahead - v * side, y + rise * k, p.z + v * ahead + u * side, k * size);
    strike(
      p,
      Math.min(ball(3.43, 1.43, 1.05), ball(4.56, 1.08, 0.67)),
      Math.min(
        ball(1.95, 0.49, 0.95),
        ball(0.81, -0.03, 1.46),
        ball(-0.9, 0, 1.19),
        ball(-2.39, 0.02, 0.71),
        ball(-3.57, -0.09, 0.49),
        ball(0.19, 0.27, 0.87, 1.82),
        ball(0.19, 0.27, 0.87, -1.82),
      ),
    );
  }
  for (const p of list) {
    if (p.hp <= 0 || p.team === shooter.team || (p.chute && state?.field?.island)) continue;
    const h = eye(p);
    strike(
      p,
      orb(o, d, p.x, p.y + h + 0.045, p.z, 0.433),
      Math.min(
        orb(o, d, p.x, p.y + h - 0.55, p.z, 0.44),
        orb(o, d, p.x, p.y + (p.crouch ? 0.31 : 0.58), p.z, 0.373),
        orb(o, d, p.x, p.y + 0.24, p.z, 0.315),
      ),
    );
    if (mounted(p)) dragon(p, p.y - 0.62, 1);
  }
  if (state?.boss?.hp > 0) dragon(state.boss, state.boss.y, state.boss.scale);
  return {
    target: target?.actor ?? target,
    head,
    len,
    cover: target ? null : block.cover,
    x: o.x + len * d.x,
    y: o.y + len * d.y,
    z: o.z + len * d.z,
  };
}
// Choose a point under the reticle, with a second segment from the player
// to enforce cover. A light cone of assistance is available on touch.
export function direction(state, p, yaw, pitch, aimed, assist = false) {
  const first = (p.control.first && !mounted(p)) || p.bot;
  const cam = cameraPose(p, yaw, pitch, aimed || first ? 1 : 0, state.field);
  const o = { x: p.x, y: p.y + eye(p), z: p.z };
  const g = gunOf(p);
  let d = cam.d;
  if (assist && !p.bot) {
    let best = aimed ? 0.039 : 0.069;
    const candidates = state.boss?.hp > 0 ? [...state.players, state.boss] : state.players;
    for (const q of candidates) {
      if (!q.hp || q.team === p.team || q.chute) continue;
      const x = q.x - cam.x,
        y = q.y + (q === state.boss ? 0 : eye(q) - 0.32) - cam.y,
        z = q.z - cam.z;
      const n = Math.hypot(x, y, z) || 1;
      const err = Math.hypot(x / n - cam.d.x, y / n - cam.d.y, z / n - cam.d.z);
      if (
        err < best &&
        (state.field?.obstruction || obstruction)(cam.x, cam.y, cam.z, x / n, y / n, z / n, n) >= n - 0.04
      ) {
        best = err;
        d = { x: x / n, y: y / n, z: z / n };
      }
    }
  }
  if ((!aimed && !first) || (mounted(p) && !p.bot)) {
    const pt = trace(state.players, p, cam, d, mounted(p) ? 87 : g.range * 1.6 + 5, state);
    const n = Math.hypot(pt.x - o.x, pt.y - o.y, pt.z - o.z) || 1;
    d = { x: (pt.x - o.x) / n, y: (pt.y - o.y) / n, z: (pt.z - o.z) / n };
  }
  return { o, d };
}
// Pick through the reticle, then verify the trajectory from the shooter's side
// of cover. A camera peeking around a wall cannot shoot through it.
export function ballistics(state, p, yaw, pitch, aimed, assist = false) {
  state = shotFrame(state, p);
  const { o, d } = direction(state, p, yaw, pitch, aimed, assist);
  const g = gunOf(p);
  const hits = [];
  const baseYaw = Math.atan2(d.x, -d.z),
    basePitch = Math.asin(clamp(d.y, -1, 1));
  const scale = g.pellets
    ? aimed
      ? 0.77
      : 1
    : (aimed ? 0.15 : 1) * (p.move ? 1.45 : 0.66) * (p.crouch ? 0.6 : 1) * (1 + p.heat);
  for (let i = 0; i < (g.pellets || 1); i++) {
    const a = state.rng() * Math.PI * 2;
    const deviation =
      i === 0 && p.heat < 0.03 && (!p.move || aimed) ? 0 : Math.sqrt(state.rng()) * g.spread * scale;
    const shot = aimVector(baseYaw + Math.cos(a) * deviation, basePitch + Math.sin(a) * deviation);
    // Stop skyward misses before their centimetres exceed the room format.
    const range = Math.min(g.range * 1.6, state.field?.island ? 192 : Infinity);
    const hit = trace(state.players, p, o, shot, range, state);
    const fall = clamp(1.2 - (hit.len / g.range) * 0.48, 0.38, 1);
    hit.power = Math.round(g.damage * fall * (hit.head ? (g.zoom > 3 ? 2.45 : 1.7) : 1));
    hits.push(hit);
  }
  return hits;
}
export function motion(p, i, dt, state) {
  if (state?.field?.island) return islandMotion(p, i, dt, state);
  p.yaw = i.yaw;
  p.pitch = i.pitch;
  p.crouch = i.crouch && !p.chute;
  p.aim = i.aim && !p.chute;
  const n = Math.hypot(i.x, i.z);
  p.move = n > 0.05;
  p.fast = i.fast && p.move && !p.aim && !p.crouch && !i.fire && !p.chute;
  const speed = p.chute ? 9.8 : p.heal > 0 ? 2.2 : p.aim ? 3.05 : p.crouch ? 2.75 : p.fast ? 8.8 : 5.7;
  const u = Math.cos(i.yaw),
    v = Math.sin(i.yaw),
    gain = speed / Math.max(1, n);
  const t = 1 - Math.exp(-dt * (p.chute ? 4 : 18));
  p.vx += ((i.x * u + i.z * v) * gain - p.vx) * t;
  p.vz += ((i.x * v - i.z * u) * gain - p.vz) * t;
  if (i.jump && p.grounded && !p.crouch && !p.chute) {
    p.vy = 7.65;
    p.grounded = false;
  }
  const old = p.y;
  if (p.chute) p.vy = i.fast ? -10.7 : -5.15;
  else p.vy = Math.max(-20, p.vy - 19.8 * dt);
  let next = old + p.vy * dt;
  const x = p.x + p.vx * dt,
    z = p.z + p.vz * dt;
  const h = p.crouch ? 1.55 : 2.02;
  if (fits(x, p.z, Math.max(old, ground(x, p.z)), 0.4, h)) p.x = x;
  else p.vx = 0;
  if (fits(p.x, z, Math.max(old, ground(p.x, z)), 0.4, h)) p.z = z;
  else p.vz = 0;
  const surface = floor(p.x, p.z, old, 0.4);
  p.grounded = next <= surface && p.vy <= 0;
  if (p.grounded) {
    next = surface;
    p.vy = 0;
    p.chute = false;
  } else if (p.vy > 0 && !fits(p.x, p.z, next, 0.35, h)) {
    next = old;
    p.vy = 0;
  }
  p.y = next;
}
export function reload(p) {
  const s = p.bag[p.slot],
    g = gunOf(p);
  if (mounted(p) || p.reload > 0 || p.heal > 0 || s.ammo === g.mag || (!s.stock && s.id !== 1)) return;
  p.reload = g.load;
}
export function equip(p, n) {
  if (mounted(p) || n === p.slot || !p.bag[n]) return;
  p.slot = n;
  p.reload = p.heal = p.heat = 0;
  p.cool = Math.max(p.cool, 0.19);
}
export function progress(p, dt) {
  p.cool = Math.max(0, p.cool - dt);
  p.heat = Math.max(0, p.heat - 1.6 * dt);
  if (p.reload > 0 && (p.reload = Math.max(0, p.reload - dt)) === 0) {
    const s = p.bag[p.slot],
      amount = Math.min(gunOf(p).mag - s.ammo, s.stock);
    s.ammo += amount;
    if (s.id !== 1) s.stock -= amount;
  }
  if (p.heal > 0 && (p.heal = Math.max(0, p.heal - dt)) === 0) {
    p.hp = Math.min(100, p.hp + 65);
    p.med--;
  }
}
export function closestLoot(state, p) {
  let best = null,
    d = 3.3;
  for (const item of state.loot) {
    if (item.gone || Math.abs(item.y - p.y) > 2) continue;
    const r = distance(p, item);
    if (
      r < d &&
      (state.field?.obstruction || obstruction)(
        p.x,
        p.y + 1,
        p.z,
        (item.x - p.x) / (r || 1),
        0,
        (item.z - p.z) / (r || 1),
        r,
      ) >=
        r - 0.02
    ) {
      d = r;
      best = item;
    }
  }
  return best;
}
