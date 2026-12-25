// How a body moves: run, roll, vault, drum pads, push, slide, fall. The same code runs on every player's own page (at display rate)
// and on the host for bots (30 times per second). The host never moves people itself, it checks the positions they report.
import { ACT, CFG, FLAG } from '../config.js';
import { clamp, clampInside, floorAt, inside, pushOut } from './collide.js';

/** @returns {import('../types.js').Body} */
export const newBody = () => ({
  x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, kx: 0, kz: 0, yaw: 0, pitch: 0, act: ACT.RUN, t: 0,
  sx: 0, sy: 0, sz: 0, ex: 0, ey: 0, ez: 0, len: 0, rollAt: -1e9, teeter: false, step: 0, peel: 0,
});

/** Put a body somewhere at rest. */
export function placeBody(b, x, y, z, yaw = b.yaw) {
  Object.assign(b, { x, y, z, yaw, vx: 0, vy: 0, vz: 0, kx: 0, kz: 0, act: ACT.RUN, t: 0, rollAt: -1e9, teeter: false, peel: 0 });
  return b;
}

/** A push from outside, metres per second. Lift throws the body into the air. */
export function pushBody(b, x, y, z) {
  if (b.act === ACT.PAD || b.act === ACT.BALL) return;
  if (y > 1 || b.act === ACT.AIR || b.act === ACT.FALL) {
    b.act = b.act === ACT.FALL ? ACT.FALL : ACT.AIR;
    b.t = 0;
    b.vx += x;
    b.vy = Math.max(b.vy, y);
    b.vz += z;
  } else {
    b.kx += x;
    b.kz += z;
  }
}

/** Ground effects under a body. Zones come from shared.zones on a client and from world.zones on the host. */
export function groundOf(b, env) {
  const g = { grip: env.mods?.grip ?? 1, slow: 1, noRoll: false, slide: (env.mods?.grip ?? 1) < 0.5, px: 0, pz: 0 };
  for (const z of env.zones ?? []) {
    if (env.now < z.from || env.now >= z.until || b.y > z.y + 1) continue;
    const dx = z.x - b.x, dz = z.z - b.z, d = Math.hypot(dx, dz);
    if (d > z.r) continue;
    if (z.k === 'ice') (g.grip = Math.min(g.grip, z.grip ?? 0.15)), (g.slide = true);
    else if (z.k === 'bramble' && !friend(z, env)) (g.slow *= z.slow ?? 0.55), (g.noRoll = true);
    else if (z.k === 'rift' && !friend(z, env) && d > 0.2) (g.px += (dx / d) * z.pull), (g.pz += (dz / d) * z.pull);
  }
  return g;
}
const friend = (zone, env) => zone.by === env.slot || (zone.team !== null && zone.team === env.team);

/**
 * Advance one body by dt seconds.
 * @param {import('../types.js').Body} b
 * @param {{mx:number,mz:number,yaw:number,pitch:number,roll?:boolean,drawing?:boolean}} it wish: ground direction in world axes, length up to 1
 * @param {import('../types.js').MoveEnv} env
 * @returns {string[]} what happened: 'roll' 'pad' 'vault' 'land' 'air' 'fall' 'slip' (b.peel is the banana peel). Empty most of the time
 */
export function moveBody(b, it, dt, env) {
  const { map, cut = 0, now } = env, mods = env.mods ?? {}, bits = env.status ?? 0, events = [];
  b.yaw = it.yaw;
  b.pitch = clamp(it.pitch, -1.35, 1.35);
  b.t += dt;
  b.teeter = false;
  if (b.act === ACT.BALL) return events; // rolled up: whoever owns the snowball moves the body
  if (bits & FLAG.ROOTED && b.act === ACT.RUN) it = { ...it, mx: 0, mz: 0, roll: false };
  const wish = Math.hypot(it.mx, it.mz), scale = wish > 1 ? 1 / wish : 1, mx = it.mx * scale, mz = it.mz * scale;
  const g = groundOf(b, env);

  if (it.roll && b.act === ACT.RUN && !g.noRoll && !(bits & FLAG.DIZZY) && now - b.rollAt >= CFG.ROLL_CD * 1000) {
    const len = Math.hypot(mx, mz);
    b.ex = len > 0.2 ? mx / len : -Math.cos(b.yaw);
    b.ez = len > 0.2 ? mz / len : -Math.sin(b.yaw);
    b.len = g.slide ? CFG.SLIDE_DIST / CFG.SLIDE_T : (CFG.ROLL_DIST * (mods.roll ?? 1)) / CFG.ROLL_T;
    b.sy = g.slide ? CFG.SLIDE_T : CFG.ROLL_T;
    b.rollAt = now;
    begin(b, ACT.ROLL);
    events.push('roll');
  }
  if (b.act === ACT.RUN)
    for (const p of map.pads)
      if ((b.x - p.x) ** 2 + (b.z - p.z) ** 2 < CFG.PAD_R ** 2 && b.y < 0.5) {
        launch(b, p, mods);
        events.push('pad');
        break;
      }

  if (b.act === ACT.RUN && env.peels && b.vx * b.vx + b.vz * b.vz > 1)
    for (const p of env.peels)
      if ((b.x - p.x) ** 2 + (b.z - p.z) ** 2 < CFG.PEEL_R ** 2 && Math.abs(b.y - p.y) < 0.6 && b.peel !== p.id) {
        const fast = Math.max(1, 5.5 / Math.hypot(b.vx, b.vz)); // off he goes, where he was running
        b.vx *= fast;
        b.vz *= fast;
        b.peel = p.id;
        begin(b, ACT.SLIP);
        events.push('slip');
        break;
      }

  if (b.act === ACT.VAULT || b.act === ACT.PAD) {
    const k = Math.min(1, b.t / b.len);
    b.x = b.sx + (b.ex - b.sx) * k;
    b.z = b.sz + (b.ez - b.sz) * k;
    if (b.act === ACT.VAULT) b.y = b.sy + Math.sin(k * Math.PI) * (CFG.VAULT_H + 0.15);
    else {
      const grav = CFG.GRAVITY * (mods.gravity ?? 1);
      b.y = Math.max(k >= 1 ? b.ey : -Infinity, b.sy + b.vy * b.t - 0.5 * grav * b.t * b.t);
    }
    if (k >= 1) {
      b.y = b.act === ACT.PAD ? b.ey : b.sy;
      b.vx = b.vz = b.vy = 0;
      if (b.act === ACT.PAD) events.push('land');
      begin(b, ACT.RUN);
    }
    return events;
  }

  // Velocity
  const decay = Math.exp(-CFG.KNOCK_DECAY * (g.slide ? 0.4 : 1) * dt); // on ice a push goes on and on
  b.kx *= decay;
  b.kz *= decay;
  if (b.act === ACT.ROLL) {
    const ease = g.slide ? Math.max(0.15, 1 - b.t / b.sy) * 1.7 : 1;
    b.vx = b.ex * b.len * ease;
    b.vz = b.ez * b.len * ease;
    if (b.t >= b.sy) {
      b.vx *= 0.55;
      b.vz *= 0.55;
      begin(b, ACT.RUN);
    }
  } else if (b.act === ACT.SLIP) {
    if (b.t >= CFG.SLIP_T) begin(b, ACT.RUN);
  } else if (b.act === ACT.RUN) {
    const speed = (it.drawing ? env.walk : CFG.RUN) * g.slow * (bits & FLAG.SLOWED ? 0.55 : 1) * (bits & FLAG.DIZZY ? 0.4 : 1);
    const k = 1 - Math.exp(-CFG.ACCEL * g.grip * dt);
    b.vx += (mx * speed - b.vx) * k;
    b.vz += (mz * speed - b.vz) * k;
  } else {
    b.vy -= CFG.GRAVITY * (mods.gravity ?? 1) * dt;
    const k = CFG.AIR_ACCEL * dt;
    b.vx += clamp(mx * CFG.RUN - b.vx, -k, k) * wish;
    b.vz += clamp(mz * CFG.RUN - b.vz, -k, k) * wish;
  }

  // Way, in steps short enough for the thinnest wall
  const air = b.act === ACT.AIR || b.act === ACT.FALL;
  const vx = b.vx + b.kx + g.px, vz = b.vz + b.kz + g.pz, steps = Math.max(1, Math.ceil((Math.hypot(vx, vz) * dt) / 0.3));
  for (let i = 0; i < steps; i++) {
    b.x += (vx * dt) / steps;
    b.z += (vz * dt) / steps;
    const wall = b.act === ACT.FALL ? null : pushOut(map, cut, b);
    if (wall?.thin && b.act === ACT.RUN && wish > 0.5 && !(bits & FLAG.ROOTED) && hop(b, wall, mx, mz, map, cut)) {
      events.push('vault');
      return events;
    }
    if (map.edge === 'wall') clampInside(map, cut, b);
    else if (b.act === ACT.RUN && Math.hypot(b.kx, b.kz) < 1.5 && inside(map, cut, b.x, b.z, -0.4)) b.teeter = clampInside(map, cut, b, CFG.EDGE) && wish > 0.3;
  }

  // Height
  const floor = b.act === ACT.FALL ? -Infinity : floorAt(map, cut, b.x, b.z, b.y);
  if (air) {
    b.y += b.vy * dt;
    if (b.vy <= 0 && b.y <= floor) {
      b.y = floor;
      b.vy = 0;
      begin(b, ACT.RUN);
      events.push('land');
    } else if (b.y < -0.6 && b.act !== ACT.FALL) {
      begin(b, ACT.FALL);
      events.push('fall');
    }
  } else if (floor < b.y - CFG.STEP_UP) {
    b.vy = 0;
    begin(b, ACT.AIR);
    events.push('air');
  } else b.y = floor;
  return events;
}

function begin(b, act) {
  b.act = act;
  b.t = 0;
}
function launch(b, p, mods) {
  const grav = CFG.GRAVITY * (mods.gravity ?? 1), top = p.top * (mods.pad ?? 1), up = Math.sqrt(2 * grav * top);
  Object.assign(b, { sx: b.x, sy: b.y, sz: b.z, ex: p.tx, ey: p.ty, ez: p.tz, vy: up, len: up / grav + Math.sqrt((2 * (top - p.ty)) / grav), kx: 0, kz: 0 });
  b.vx = (p.tx - b.x) / b.len;
  b.vz = (p.tz - b.z) / b.len;
  begin(b, ACT.PAD);
}
/** Start a hop over a low thin wall if the way behind it is free. */
function hop(b, s, mx, mz, map, cut) {
  const r = CFG.BODY_R + 0.05, along = s.thin === 'x';
  // Only across the thin side, not along the wall and not into its end.
  if (along ? b.z < s.z0 - 0.1 || b.z > s.z1 + 0.1 || Math.abs(mx) < 0.5 : b.x < s.x0 - 0.1 || b.x > s.x1 + 0.1 || Math.abs(mz) < 0.5) return false;
  const to = { x: b.x, y: b.y, z: b.z };
  if (along) to.x = mx > 0 ? s.x1 + r : s.x0 - r;
  else to.z = mz > 0 ? s.z1 + r : s.z0 - r;
  if (along ? (b.x - s.x0) * mx > 0 && (mx > 0 ? b.x > s.x1 : b.x < s.x0) : mz > 0 ? b.z > s.z1 : b.z < s.z0) return false;
  const free = { ...to };
  if (pushOut(map, cut, free) || !inside(map, cut, to.x, to.z, 0.2)) return false;
  Object.assign(b, { sx: b.x, sy: b.y, sz: b.z, ex: to.x, ey: b.y, ez: to.z, len: CFG.VAULT_T });
  b.vx = (to.x - b.x) / b.len;
  b.vz = (to.z - b.z) / b.len;
  begin(b, ACT.VAULT);
  return true;
}
