// Snapshots in, smooth motion out. Used live and for replays. Owner: core.
//
// Bodies of others: a curve through the last places and speeds, a short straight line when the next snapshot is late.
// Balls: every client flies them itself. A "key" is a known state at a known time (snapshot, kick event, own guess). When the key changes,
// the picture does not jump: the difference is kept as an error that melts away at a limited speed.
import { ARENA_IDS } from '../data/arenas.js';
import { ACT, FLAG, NOBODY, PHASES, SLOTS, isKeeper, teamOf } from '../protocol.js';
import { carryPoint, envOfHead, stepBall } from '../sim/ball.js';

const GLIDE = 110;      // ms a body goes on after the newest snapshot
const JUMP = 5;         // metres: more than this is a teleport
const KEEP = 40;        // snapshots, host pages get one per simulation step
const STEP = 1000 / 60;
/** Quantised "seconds ago" turned into a steady stamp. */
const steady = (old, now) => (old !== undefined && Math.abs(old - now) < 130 ? old : now);
const turn = (d) => Math.atan2(Math.sin(d), Math.cos(d));
const NONE = [];

export function newFrame() {
  return { time: 0, dt: 0, replay: false, phase: 'warmup', phaseTime: 0, phaseLeft: 0, clock: 0, surge: false, arena: 'colosseum', goalW: 6.4, goalH: 2.45, goalX: 0, card: 0, cardLeft: 0, gravity: 1, ice: false, wind: [0, 0], kickoff: 2, bodies: Array(SLOTS).fill(null), balls: [], zones: [], me: -1, team: 0, ball: null, situation: 'loose', target: -1, load: 0, info: null, roster: [] };
}

export function createFeed() {
  let snaps = [];                     // { time, s }
  const stamps = Array(SLOTS).fill(null);
  const views = Array.from({ length: SLOTS }, (_, slot) => ({ slot, team: teamOf(slot), keeper: isKeeper(slot), hero: '', name: '', human: false, auto: false, me: false, boosts: NONE, x: 0, y: 0, z: 0, yaw: 0, vx: 0, vz: 0, speed: 0, act: 0, at: 0, status: 0, left: 0, flags: 0, flux: 0, ult: 0, cd: 0, size: 1, spd: 1, grip: 1, hop: 1, hasBall: false, hands: false }));
  const ease = Array.from({ length: SLOTS }, () => ({ seen: false, glided: false, x: 0, z: 0, ex: 0, ez: 0 }));
  const keys = new Map();             // ball id -> [{ time, o, guess?, by? }] in order of time
  const drawn = new Map();            // ball id -> what is on the screen
  const zones = [];
  let rosterSeen = null, bySlot = [];
  const point = {}, env = envOfHead({}, NONE, 'colosseum', 0);

  function addKey(id, key) {
    let list = keys.get(id);
    if (!list) keys.set(id, (list = []));
    let i = list.length;
    while (i > 0 && list[i - 1].time > key.time) i--;
    list.splice(i, 0, key);
    if (list.length > KEEP) list.shift();
  }
  const forget = (id, test) => { const list = keys.get(id); if (list?.some(test)) keys.set(id, list.filter((k) => !test(k))); };

  /** The ball of a snapshot. Until the host has heard of my kick its words about "the ball at my feet" are old news. */
  function ballKey(time, o) {
    const list = keys.get(o.id), guess = list?.find((k) => k.guess), owner = o.owner === NOBODY ? -1 : o.owner;
    if (guess) {
      if (owner === guess.by && time < guess.time + 280) return;
      if (owner >= 0 || o.kick !== guess.before) forget(o.id, (k) => k.guess); // confirmed, or somebody was faster
      else if (time > guess.time) return;
    }
    addKey(o.id, { time, o: { ...o, owner, last: o.last === NOBODY ? -1 : o.last, fuseAt: o.fuse ? time + o.fuse * 1000 : 0, inNet: 0 } });
  }

  function fly(d, time, steer) {
    // Long gaps are cut: after a sleep the next snapshot decides anyway.
    if (time - d.at > 600) d.at = time - 600;
    while (d.at < time) {
      const h = Math.min(STEP, time - d.at);
      env.time = d.at;
      steer?.(d.id, d.sim, d.at, h / 1000);
      stepBall(d.sim, h / 1000, env);
      d.at += h;
    }
  }
  function ballAt(id, time, dt, f, steer) {
    const list = keys.get(id);
    if (!list?.length) return null;
    let i = list.length - 1;
    while (i > 0 && list[i].time > time) i--;
    const key = list[i];
    let d = drawn.get(id);
    if (!d) drawn.set(id, (d = { id, key: null, basis: null, at: 0, sim: {}, claim: null, ex: 0, ey: 0, ez: 0, view: { id, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, spin: 0, owner: -1, last: -1, charge: 0, fuse: 0, el: 0, fake: false, flight: 0, ft: 0, r: 0.22 } }));
    const o = d.sim, v = d.view, fresh = d.key === null;
    if (d.key !== key || time < d.at) { Object.assign(o, key.o); d.at = key.time; d.key = key; }
    if (o.owner < 0) fly(d, time, steer);
    else d.at = Math.max(d.at, time);
    // "Mine" before the host has said so: ends with his word or after a while.
    const c = d.claim;
    if (c && (o.owner >= 0 || time > c.until || (key.time > c.at + 150 && !key.guess))) d.claim = null;
    const holder = d.claim ? d.claim.slot : o.owner, b = holder >= 0 ? f.bodies[holder] : null, basis = d.claim ?? (o.owner >= 0 ? o.owner : key);
    let x = o.x, y = o.y, z = o.z, vx = o.vx, vy = o.vy, vz = o.vz;
    if (b) {
      carryPoint(b, b.size, !!(b.flags & FLAG.sprint), point);
      x = point.x; y = point.y; z = point.z; vx = b.vx; vy = 0; vz = b.vz;
    }
    if (fresh) d.ex = d.ey = d.ez = 0;
    else if (d.basis !== basis) {
      // What was on the screen goes on from where it was.
      d.ex = v.x + v.vx * dt - x; d.ey = v.y - y; d.ez = v.z + v.vz * dt - z;
      if (Math.hypot(d.ex, d.ey, d.ez) > JUMP) d.ex = d.ey = d.ez = 0;
    }
    d.basis = basis;
    const e = Math.hypot(d.ex, d.ey, d.ez);
    if (e > 0) { const less = Math.max(0, e - Math.min(e * (1 - Math.exp(-(b ? 18 : 10) * dt)) + 0.002, (b ? 16 : 11) * dt)) / e; d.ex *= less; d.ey *= less; d.ez *= less; }
    v.x = x + d.ex; v.y = Math.max(o.r * 0.9, y + d.ey); v.z = z + d.ez; v.vx = vx; v.vy = vy; v.vz = vz;
    v.owner = b ? holder : -1; v.last = d.claim ? holder : o.last; v.spin = o.spin; v.charge = o.charge; v.fuse = o.fuseAt ? Math.max(0, (o.fuseAt - time) / 1000) : 0; v.el = o.el; v.fake = o.fake; v.flight = b ? 0 : o.flight; v.ft = o.ft; v.r = o.r;
    if (b) b.hasBall = true;
    return v;
  }

  function sampleBody(slot, i, past, dt, f, own) {
    const now = snaps[i], next = snaps[i + 1], a = now.s.b[slot], b = next?.s.b[slot], v = views[slot], q = ease[slot];
    if (!a) { q.seen = false; return null; }
    const who = bySlot[slot], st = stamps[slot];
    v.hero = who?.hero ?? (v.keeper ? 'warden' : 'kira'); v.name = who?.name ?? ''; v.human = !!who && !who.bot; v.auto = !!who?.auto; v.boosts = who?.boosts ?? NONE; v.me = slot === f.me;
    let from = a, x = a.x, y = a.y, z = a.z, vx = a.vx, vz = a.vz, yaw = a.yaw, flux = a.flux, ult = a.ult, size = a.size, glided = false;
    if (b && past > now.time) {
      const h = (next.time - now.time) / 1000, k = Math.min(1, (past - now.time) / (next.time - now.time)), dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
      if (dx * dx + dy * dy + dz * dz > JUMP * JUMP) { if (k > 0.5) { from = b; x = b.x; y = b.y; z = b.z; vx = b.vx; vz = b.vz; yaw = b.yaw; } } else {
        const wx = (a.vx + b.vx) * 0.5 * h - dx, wz = (a.vz + b.vz) * 0.5 * h - dz;
        if (wx * wx + wz * wz < 0.09) {
          // Speeds explain the way: a round curve instead of corners.
          const k2 = k * k, k3 = k2 * k, h10 = (k3 - 2 * k2 + k) * h, h01 = 3 * k2 - 2 * k3, h11 = (k3 - k2) * h;
          x += dx * h01 + a.vx * h10 + b.vx * h11; z += dz * h01 + a.vz * h10 + b.vz * h11;
        } else { x += dx * k; z += dz * k; }
        y += dy * k; vx += (b.vx - a.vx) * k; vz += (b.vz - a.vz) * k; yaw += turn(b.yaw - a.yaw) * k; flux += (b.flux - a.flux) * k; ult += (b.ult - a.ult) * k; size += (b.size - a.size) * k;
        if (k > 0.5 && b.status !== a.status) from = b;
      }
    } else if (past > now.time) {
      const s = Math.min(past - now.time, GLIDE) / 1000;
      x += a.vx * s; z += a.vz * s; glided = true;
      if (a.y > 0.02 || a.vy > 0) y = Math.max(0, y + a.vy * s - 7 * f.gravity * s * s);
    }
    // The guess at the end of a glide was a little wrong: melt it.
    if (q.seen && q.glided && !own) {
      const ex = q.x + vx * dt - x, ez = q.z + vz * dt - z;
      if (Math.hypot(ex, ez) < 1.5) { q.ex = ex; q.ez = ez; } else q.ex = q.ez = 0;
    }
    const melt = Math.exp(-14 * dt);
    q.ex *= melt; q.ez *= melt; q.seen = true; q.glided = glided;
    v.x = q.x = x + q.ex; v.y = y; v.z = q.z = z + q.ez; v.yaw = yaw; v.vx = vx; v.vz = vz; v.flux = flux; v.ult = ult; v.size = size;
    v.act = from.act; v.status = from.status; v.flags = from.flags; v.spd = from.spd; v.grip = from.grip; v.hop = from.hop;
    v.at = st && st.act === from.act ? Math.max(0, (past - st.actAt) / 1000) : from.at; v.left = st && st.status === from.status ? Math.max(0, (st.until - past) / 1000) : from.left; v.cd = st ? Math.max(0, (st.cdUntil - past) / 1000) : from.cd;
    if (own) Object.assign(v, own);
    v.hands = !!(v.flags & FLAG.holding);
    v.speed = Math.hypot(v.vx, v.vz);
    v.hasBall = false;
    return v;
  }

  return {
    get newest() { return snaps.at(-1)?.time ?? 0; },
    get oldest() { return snaps[0]?.time ?? 0; },
    get last() { return snaps.at(-1)?.s ?? null; },
    latest: (slot) => snaps.at(-1)?.s.b[slot] ?? null,
    /** The stick bends my own shot: steer(ball id, state, time, seconds) */
    steer: null,
    /** @param {ReturnType<typeof import('../protocol.js').decodeSnapshot>} s */
    push(time, s) {
      if (!s || (snaps.length && time <= snaps.at(-1).time)) return;
      snaps.push({ time, s });
      if (snaps.length > KEEP) snaps.shift();
      for (let slot = 0; slot < SLOTS; slot++) {
        const b = s.b[slot], old = stamps[slot];
        if (!b) { stamps[slot] = null; continue; }
        const st = old ?? { act: -1, actAt: 0, status: -1, until: 0, cdUntil: 0 };
        st.actAt = st.act === b.act ? steady(st.actAt, time - b.at * 1000) : time - b.at * 1000; st.act = b.act;
        st.until = st.status === b.status ? steady(st.until, time + b.left * 1000) : time + b.left * 1000; st.status = b.status;
        st.cdUntil = steady(st.cdUntil, time + b.cd * 1000);
        stamps[slot] = st;
      }
      for (const o of s.o) ballKey(time, o);
      for (const id of keys.keys()) if (!s.o.some((o) => o.id === id)) { keys.delete(id); drawn.delete(id); }
    },
    /** Exact start of a flight: from the kick event, or from my own press (guess: the slot that kicked, replaced by the host's word). */
    kick(time, d, guess = -1) {
      const list = keys.get(d.b), base = list?.at(-1)?.o;
      if (!base) return;
      forget(d.b, (k) => k.guess);
      const o = { ...base, x: d.p[0], y: d.p[1], z: d.p[2], vx: d.v[0], vy: d.v[1], vz: d.v[2], spin: d.w, owner: -1, last: d.s, charge: d.c, flight: d.f, ft: 0, fuseAt: ['shot', 'volley', 'header'].includes(d.k) ? 0 : base.fuseAt, kick: d.n, inNet: 0 };
      addKey(d.b, guess >= 0 ? { time, guess: true, by: guess, before: base.kick, o } : { time, o });
      if (guess >= 0) { const v = drawn.get(d.b); if (v) v.claim = null; }
    },
    /** The host has not answered to my kick: he does not know about it. */
    dropGuess(before) { for (const id of keys.keys()) forget(id, (k) => k.guess && k.time < before); },
    /** The ball reached my feet on my screen. It is mine until the host says something else. */
    claim(id, slot, at, until) { const d = drawn.get(id); if (d && !d.claim) d.claim = { slot, at, until }; },
    claimed: (id) => !!drawn.get(id)?.claim,
    /** Fly a copy of what is known, for tests and forecasts. */
    keysOf: (id) => keys.get(id) ?? NONE,
    /**
     * Fill the frame. past: time for everybody else. ball: time for the balls. ahead: my own present, counts and breaks run on it.
     * own: fields that replace those of frame.bodies[me], or null.
     */
    fill(f, { past, ball = past, ahead = past, dt = 0, own = null }) {
      let i = snaps.length - 1;
      if (i < 0) return f;
      while (i > 0 && snaps[i].time > past) i--;
      const { time, s } = snaps[i], h = s.h, late = (past - time) / 1000, newest = snaps.at(-1);
      f.time = past; f.dt = dt;
      f.phase = PHASES[h.phase] ?? 'play'; f.phaseTime = h.pt + late; f.phaseLeft = Math.max(0, h.pl - late);
      f.clock = f.phase === 'play' ? Math.max(0, h.clock - late) : f.phase === 'golden' ? h.clock + late : h.clock;
      if (f.phase === 'kickoff' && newest.s.h.phase === h.phase && ahead > past) {
        // Everybody starts with the same whistle, no matter how far away the host is.
        const on = (ahead - newest.time) / 1000;
        f.phaseTime = newest.s.h.pt + on; f.phaseLeft = newest.s.h.pl - on;
        if (f.phaseLeft <= 0) { f.phase = f.info?.golden ? 'golden' : 'play'; f.phaseTime = -f.phaseLeft; f.phaseLeft = 0; }
      }
      f.surge = h.surge; f.arena = ARENA_IDS[h.arena] ?? 'colosseum'; f.goalW = h.goalW; f.goalH = h.goalH; f.goalX = h.goalX;
      f.card = h.card; f.cardLeft = Math.max(0, h.cardLeft - late); f.gravity = h.gravity; f.ice = h.ice; f.wind[0] = h.windX; f.wind[1] = h.windZ; f.kickoff = h.kick;
      if (rosterSeen !== f.roster) { rosterSeen = f.roster; bySlot = []; for (const r of f.roster) bySlot[r.slot] = r; }
      for (let slot = 0; slot < SLOTS; slot++) f.bodies[slot] = sampleBody(slot, i, past, dt, f, slot === f.me ? own : null);
      env.arena = f.arena; env.gravity = h.gravity; env.goalW = h.goalW; env.goalH = h.goalH; env.goalX = h.goalX; env.wind[0] = h.windX; env.wind[1] = h.windZ; env.zones = s.z;
      f.balls.length = 0; f.ball = null;
      for (const id of keys.keys()) {
        const v = ballAt(id, ball, dt, f, this.steer);
        if (!v) continue;
        f.balls.push(v);
        if (!v.fake && !f.ball) f.ball = v;
      }
      f.zones.length = 0;
      for (let k = 0; k < s.z.length; k++) { const z = (zones[k] ??= {}), from = s.z[k]; Object.assign(z, from); z.age = from.age + late; z.left = Math.max(0, from.left - late); f.zones.push(z); }
      f.team = f.me >= 0 ? teamOf(f.me) : 0;
      const holder = f.ball ? f.ball.owner : -1;
      f.situation = holder < 0 ? 'loose' : holder === f.me ? 'mine' : f.me >= 0 && teamOf(holder) === f.team ? 'ours' : 'theirs';
      return f;
    },
    reset() { snaps = []; stamps.fill(null); keys.clear(); drawn.clear(); for (const q of ease) { q.seen = q.glided = false; q.ex = q.ez = 0; } },
  };
}
export { ACT };
