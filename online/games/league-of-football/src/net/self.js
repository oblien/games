// My own body on a guest's screen. It runs ahead of the host with the same moveBody the host uses. Every snapshot is the truth for its
// moment: the body starts there again and repeats everything my stick and buttons did since. The rest is a small error that melts. Owner: core.
import { MOVE, WARDEN } from '../data/tuning.js';
import { ACT, FLAG, NEUTRAL, STATUS, isKeeper, teamOf } from '../protocol.js';
import { energy, moveBody, params, staticMods } from '../sim/body.js';
import { holdZone, leanOf } from '../sim/warden.js';

const STEP = 1000 / 60;
/** Dashes the host may start without me knowing: how long they last. */
const DASHES = { [ACT.dash]: ['dash', 600], [ACT.slide]: ['slide', 350], [ACT.diveL]: ['dive', WARDEN.diveTime * 1000], [ACT.diveR]: ['dive', WARDEN.diveTime * 1000] };
const turn = (d) => Math.atan2(Math.sin(d), Math.cos(d));

/** f: the live frame (reads arena, gravity, phase, heroes). */
export function createSelf(f) {
  const k = { slot: -1, team: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, dash: null, status: 0, mods: null, dyn: { spd: 1, grip: 1, hop: 1 }, flux: 100, fluxAt: 0, spentUntil: 0, sprinting: false };
  const out = { x: 0, y: 0, z: 0, yaw: 0, vx: 0, vz: 0, act: 0, at: 0, flags: 0 };
  const env = { arena: 'colosseum', gravity: 1 }, zone = { arena: 'colosseum', emptyNets: false }, stick = { x: 0, z: 0, sprint: false, load: false, aim: 0 };
  const tape = [];          // my stick per step: { t, x, z, sprint, live }
  let time = 0, moves = [], freeAt = Infinity, ex = 0, ey = 0, ez = 0, eyaw = 0, snapAt = 0, others = null, fixed = 0;

  function step(t, dt, i) {
    const h = dt / 1000;
    if (k.status && t >= freeAt) { k.status = STATUS.none; freeAt = Infinity; }
    let push = 1;
    for (const m of moves) {
      if (m.at > t - dt && m.at <= t) {
        if (m.jump) { k.vy = m.jump; k.y = Math.max(k.y, 0.001); }
        if (m.to) { k.x = m.to.x; k.z = m.to.z; }
        if (m.push) { k.vx = m.push.x; k.vz = m.push.z; }
        if (m.yaw != null) k.yaw = m.yaw;
      }
      if (m.dash && t >= m.at + m.wait && t < m.at + m.wait + m.lasts) k.dash = { ...m.dash, until: m.at + m.wait + m.lasts };
      if (m.buff && t >= m.at && t < m.at + m.buff.seconds * 1000 && k.dyn.spd < 1.05) push = m.buff.spd;
    }
    stick.x = i.x; stick.z = i.z; stick.sprint = i.sprint;
    const keeper = isKeeper(k.slot), loose = !!f.info?.emptyNets, live = i.live;
    if (keeper && live && !loose && Math.abs(i.x) + Math.abs(i.z) < 0.12) stick.x = leanOf(k, f.ball, { w: f.goalW, x: f.goalX }, ballEnv());
    energy(k, live && i.sprint && Math.hypot(i.x, i.z) > 0.1 && (!keeper || loose) && k.status === STATUS.none, h, t);
    stick.sprint = k.sprinting;
    const spd = k.dyn.spd;
    k.dyn.spd = spd * push;
    env.arena = f.arena; env.gravity = f.gravity;
    moveBody(k, live ? stick : NEUTRAL, h, env, params(k, !!i.ball, !live, loose), t);
    k.dyn.spd = spd;
    if (keeper) { zone.arena = f.arena; zone.emptyNets = loose; holdZone(zone, k); }
    bump(t);
  }
  const ballEnv = () => ({ arena: f.arena, gravity: f.gravity, goalW: f.goalW, goalH: f.goalH, goalX: f.goalX, wind: f.wind, zones: f.zones, time });
  /** The host keeps bodies apart. The others are where their last speed has taken them. */
  function bump(t) {
    if (!others) return;
    const s = Math.min(0.3, Math.max(0, (t - snapAt) / 1000)), mine = MOVE.separation * 0.5 * k.mods.size;
    for (let slot = 0; slot < others.length; slot++) {
      const o = others[slot], v = f.bodies[slot];
      if (!o || !v || slot === k.slot || Math.abs(o.y - k.y) > 1.4) continue;
      const mods = staticMods(v.hero, v.boosts), min = mine + MOVE.separation * 0.5 * mods.size, dx = o.x + o.vx * s - k.x, dz = o.z + o.vz * s - k.z, d = Math.hypot(dx, dz);
      if (d >= min || d < 1e-4) continue;
      const share = mods.weight / (k.mods.weight + mods.weight);
      k.x -= (dx / d) * (min - d) * share; k.z -= (dz / d) * (min - d) * share;
    }
  }

  return {
    k,
    get on() { return k.slot >= 0; },
    get time() { return time; },
    /** Largest correction of the last snapshot in metres, for tests. */
    get fixed() { return fixed; },
    /** My stick at a moment of the last second, for bending shots. */
    stickAt(t) { for (let i = tape.length - 1; i >= 0; i--) if (tape[i].t <= t) return tape[i]; return tape[0] ?? NEUTRAL; },
    off() { k.slot = -1; moves = []; tape.length = 0; },
    /**
     * Something my press does at once. m: { act, seconds, jump?, dash?: {x,z,speed,kind}, wait? ms before the dash, lasts? ms of the dash, to?, push?, buff?, yaw? }
     */
    move(m) { moves.push({ wait: 0, lasts: 0, ok: false, ...m, at: time, from: time }); if (moves.length > 6) moves.shift(); if (m.yaw != null) k.yaw = m.yaw; if (m.jump) { k.vy = m.jump; k.y = Math.max(k.y, 0.001); } if (m.to) { ex += k.x - m.to.x; ez += k.z - m.to.z; ex = ez = 0; k.x = m.to.x; k.z = m.to.z; } if (m.push) { k.vx = m.push.x; k.vz = m.push.z; } },
    /** Run until host time `ahead`. i: { x, z, sprint, live, ball }. @returns the fields that replace those of my ViewBody */
    run(ahead, dt, i, flags) {
      if (ahead - time > 400) { time = ahead - STEP; tape.length = 0; }
      while (time + STEP <= ahead) {
        time += STEP;
        const row = tape.length > 70 ? tape.shift() : {};
        row.t = time; row.x = i.x; row.z = i.z; row.sprint = i.sprint; row.live = i.live; row.ball = i.ball;
        tape.push(row);
        step(time, STEP, row);
      }
      const rest = Math.max(0, Math.min(STEP, ahead - time)) / 1000, e = Math.hypot(ex, ey, ez);
      if (e > 0) { const less = Math.max(0, e - Math.min(e * (1 - Math.exp(-9 * dt)) + 0.001, 9 * dt)) / e; ex *= less; ey *= less; ez *= less; }
      eyaw *= Math.exp(-12 * dt);
      out.x = k.x + k.vx * rest + ex; out.y = Math.max(0, k.y + (k.y > 0 ? k.vy * rest : 0) + ey); out.z = k.z + k.vz * rest + ez; out.yaw = k.yaw + eyaw; out.vx = k.vx; out.vz = k.vz;
      out.flags = (flags & ~FLAG.sprint) | (k.sprinting ? FLAG.sprint : 0);
      while (moves.length && time > moves[0].at + 1600) moves.shift();
      let act = null;
      for (const m of moves) if (m.act && ahead < m.at + m.seconds * 1000) act = m;
      return { out, act };
    },
    /** The host's word about my body at host time `at`. */
    correct(b, slot, at, s) {
      if (k.slot !== slot) { this.off(); k.slot = slot; k.team = teamOf(slot); time = Math.max(time, at); ex = ey = ez = eyaw = 0; Object.assign(k, { x: b.x, y: b.y, z: b.z, yaw: b.yaw, flux: b.flux, fluxAt: 0, spentUntil: 0 }); }
      const v = f.bodies[slot], x = k.x + ex, y = k.y + ey, z = k.z + ez, yaw = k.yaw + eyaw, was = k.status;
      k.mods = staticMods(v?.hero ?? 'kira', v?.boosts ?? []);
      others = s.b; snapAt = at;
      Object.assign(k, { x: b.x, y: b.y, z: b.z, vx: b.vx, vy: b.vy, vz: b.vz, yaw: b.yaw, status: b.status, flux: b.flux, dash: null });
      k.dyn.spd = b.spd; k.dyn.grip = b.grip; k.dyn.hop = b.hop;
      freeAt = b.status ? at + b.left * 1000 : Infinity;
      if (b.status && b.status !== was) moves = [];
      const dash = DASHES[b.act];
      if (dash && b.at * 1000 < dash[1]) { const n = Math.hypot(b.vx, b.vz); if (n > 4) k.dash = { x: b.vx / n, z: b.vz / n, speed: n, kind: dash[0], until: at + dash[1] - b.at * 1000 }; }
      moves = moves.filter((m) => {
        if (m.ok || m.from > at + 40) return true;
        const seen = m.shows.includes(b.act) && b.at * 1000 < at - m.from + 140;
        if (seen) { m.ok = true; m.at = at - b.at * 1000 - (b.act === ACT.slide && m.wait ? m.wait : 0); if (m.at > at - 1) m.at = at - 1; return true; }
        // Not there yet: my press is still on its way. After a while it was refused.
        if (at - m.from > 230) return false;
        m.at = at + 1;
        return true;
      });
      // The first step is shorter, so that the steps fall on the same moments as before.
      let i = 0;
      while (i < tape.length && tape[i].t <= at) i++;
      for (let t = at; i < tape.length; i++) { step(tape[i].t, tape[i].t - t, tape[i]); t = tape[i].t; }
      ex = x - k.x; ey = y - k.y; ez = z - k.z; eyaw = turn(yaw - k.yaw);
      fixed = Math.hypot(ex, ez);
      if (fixed > 3.5) ex = ey = ez = 0;
      if (fixed < 0.02) ex = ez = 0;
    },
  };
}
