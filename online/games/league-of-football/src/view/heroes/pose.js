// From a ViewBody to a pose: running that sticks to the ground, actions, statuses, looking at the ball, gliding from one state into the next. Owner: heroes.
// Works from any frame of any match or replay. What it remembers (phase of the legs, smooth lean) only makes things smoother.
import { heroOf } from '../../data/heroes.js';
import { ACTS, FLAG, STATUSES, isKeeper } from '../../protocol.js';
import { B, POSE_SIZE, ease, ramp } from './rig.js';
import { ACTION, EMOTES, STATE, charge, cheerRun, clap, createPuppet, dance, fistPump, hold, panic, plane, sad, signature, slippery } from './moves.js';

const TAU = Math.PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** Gliding value: same result for one long or many short steps. */
const glide = (v, to, speed, dt) => to + (v - to) * Math.exp(-speed * dt);

/** Steps per second (left + right = one) for a ground speed in body lengths of a 1.8 m hero. */
export const cadence = (v) => (v < 1.5 ? 0.62 + v * 0.36 : 0.94 + 0.147 * v);
/** Longest way a planted foot travels under the body, in cm. */
const REACH = 74;
const GAITS = [['walk', 1.5], ['run', 4.7], ['sprint', 9]];

/** Where in each clip a foot is planted, measured once per skeleton. */
export function studyGait(p) {
  const out = {};
  for (const [name] of GAITS) {
    const n = 64, feet = [B.footL, B.footR].map((j) => {
      const y = [], z = [], x = [];
      for (let i = 0; i < n; i++) { p.start(); p.frame(name, i / n); const v = p.at(j); x.push(v[0]); y.push(v[1]); z.push(v[2]); }
      const low = Math.min(...y) + 2.2, down = y.map((v) => v < low);
      // The stance starts where the foot is farthest in front and ends with the last low frame.
      let start = 0;
      for (let i = 0; i < n; i++) if (down[i] && (!down[start] || z[i] > z[start])) start = i;
      let end = start;
      while (down[(end + 1) % n] && end - start < n * 0.7) end++;
      return { from: start / n, span: (end - start) / n, front: z[start], rear: z[end % n], x: x[start] };
    });
    out[name] = { feet, mid: feet[0].from + feet[0].span / 2 };
  }
  return out;
}

export function newMemory(slot = 0) {
  return { time: NaN, x: 0, y: 0, z: 0, vx: 0, vz: 0, vy: 0, ax: 0, az: 0, v0: 4, phase: slot * 0.13, yaw: 0, look: 0, tilt: 0, key: '', from: new Float32Array(POSE_SIZE), fade: 0, fadeFor: 0.1, act: 0, prev: 0, actAt: 0, status: 0, statusFor: 0, spin: 0, spinTo: 0, dirX: 0, dirZ: 1, frozen: new Float32Array(POSE_SIZE), sq: 0, sv: 0, air: 0, ready: 0, move: 0, side: 0, emote: -1, emoteAt: 0, mood: 0, block: 0, reel: 0 };
}

/**
 * One brain per body. `out` after pose(): { yaw, lift (m), sx, sy, sz, planted: [left, right] } for the object that carries the skeleton.
 * @param {ReturnType<typeof import('./rig.js').createPoser>} p
 */
export function createBrain(p, slot = 0) {
  const u = createPuppet(p), gait = studyGait(p), m = newMemory(slot), out = { yaw: 0, lift: 0, sx: 1, sy: 1, sz: 1, planted: [false, false], foot: [new Float32Array(3), new Float32Array(3)], ice: 0 };
  const c = { hero: 'kira', slot, time: 0, v: 0, air: 0, rise: 0, ballY: 0, lift: 0, up: 0.45, missed: false, ball: null, fly: 0, spin: 0, dir: [0, 1], rest: 9, dance: undefined, out }, ballSpot = [0, 118, 34], qL = new Float32Array(4), qR = new Float32Array(4);

  /** Running, walking, strafing, standing. G = metres per 1.8 m body unit. */
  function locomotion(b, f, G, dt, alert) {
    const v = m.speed / G, s = Math.sin(m.yaw), k = Math.cos(m.yaw), fwd = b.vx * s + b.vz * k, left = b.vx * k - b.vz * s;
    const theta = v > 0.2 ? Math.atan2(left, fwd) : 0, go = ramp(v, 0.25, 1.1);
    const cad = cadence(v), stride = (Math.max(0.3, v) / cad) * 100, side = Math.abs(Math.sin(theta)), reach = REACH * (1 - 0.3 * side) * (0.55 + 0.45 * ramp(v, 0.4, 2.2)), contact = Math.min(0.62, reach / stride), travel = contact * stride;
    m.phase = (m.phase + cad * dt * (v > 0.2 ? 1 : 0)) % 1;
    const ph = m.phase;
    p.start();
    // Standing: the idle clip, or an athletic stance while the ball is in play.
    p.add('idle', c.time * 0.35);
    if (alert > 0.01 && go < 0.99) {
      const sway = Math.sin(c.time * 2.1 + slot), bob = Math.abs(Math.sin(c.time * 3.4 + slot * 1.7));
      p.hold();
      u.hips(3 * sway, -9 - 1.8 * bob, -2); u.tilt(0.12); u.back(0.16, 0.06 * sway); u.stance(20, 5, 0.32);
      u.arm(1, [0.62, -0.72, 0.12], [0.35, -0.12, 0.85]); u.arm(-1, [0.62, -0.72, 0.12], [0.35, -0.12, 0.85]);
      p.fade(alert);
    } else if (go < 0.99) { const t = Math.sin(c.time * 1.9 + slot); u.back(0.012 * t); u.head(-0.01 * t); }
    if (go > 0.01) {
      p.hold();
      let i = 0;
      while (i < GAITS.length - 1 && GAITS[i + 1][1] < v) i++;
      const a = GAITS[i], e = GAITS[i + 1], w = e ? ease((v - a[1]) / (e[1] - a[1])) : 0;
      step(a[0], ph, contact, 1);
      if (e && w > 0.01) step(e[0], ph, contact, w);
      // Sideways and backwards: hips follow the way, chest stays with the eyes, feet step along the way.
      const back = Math.abs(theta) > Math.PI / 2, fold = back ? wrap(theta - Math.PI) : theta, turn = clamp(fold, -1.1, 1.1) * 0.62;
      if (Math.abs(turn) > 0.02) { u.tilt(0, turn, 0); u.back(0, -turn, 0); }
      u.hips(0, -2 - 3.2 * ramp(v, 5, 9.5), 0);
      // Leaning: into the acceleration, and forward with the speed.
      const lean = 0.05 + 0.2 * ramp(v, 3, 9.5) * (back ? -0.4 : 1 - side), X = clamp(m.az, -1, 1) * 0.3 + lean * Math.cos(theta), Z = -(clamp(m.ax, -1, 1) * 0.36 + lean * Math.sin(theta));
      u.tilt(X, 0, Z); u.hips(-Math.sin(Z) * 55, 0, Math.sin(X) * 30);
      if (v > 5.5) { const pump = ramp(v, 5.5, 9.5), q = Math.sin(ph * TAU + 0.4); p.turn(B.armL, 0.35 * q * pump, 0, 0); p.turn(B.armR, -0.35 * q * pump, 0, 0); u.back(0.05 * pump, 0.14 * q * pump, 0); }
      leg(1, ph, a[0], e?.[0], w, contact, travel, theta, turn); leg(-1, (ph + 0.5) % 1, a[0], e?.[0], w, contact, travel, theta, turn);
      p.fade(go);
    }
    out.planted[0] = go > 0.9 ? ph < contact : true; out.planted[1] = go > 0.9 ? (ph + 0.5) % 1 < contact : true;
  }
  const legPhase = (foot, ph, contact) => (ph < contact ? foot.from + (ph / contact) * foot.span : foot.from + foot.span + ((ph - contact) / (1 - contact)) * (1 - foot.span));
  function step(name, ph, contact, w) {
    const g = gait[name], [l, r] = g.feet;
    p.frame(name, g.mid + ph - contact / 2, w, 'trunk'); p.frame(name, legPhase(l, ph, contact), w, 'legL'); p.frame(name, legPhase(r, (ph + 0.5) % 1, contact), w, 'legR');
  }
  /** Put a foot exactly where the ground is, and turn the path of the foot into the direction of travel. */
  function leg(side, ph, a, e, w, contact, travel, theta, turn) {
    const J = side > 0 ? B.footL : B.footR, i = side > 0 ? 0 : 1, ga = gait[a].feet[i], ge = e ? gait[e].feet[i] : ga;
    const front = (ga.front + (ge.front - ga.front) * w), rear = (ga.rear + (ge.rear - ga.rear) * w), scale = travel / Math.max(20, front - rear);
    const q = side > 0 ? qL : qR; p.fk(); for (let k = 0; k < 4; k++) q[k] = p.Q[J * 4 + k];
    // Late in the swing the knee drives up and the foot reaches out in front.
    const fast = ramp(c.v, 2, 7), air = ph < contact ? 0 : (ph - contact) / (1 - contact), drive = fast * Math.sin(Math.PI * clamp((air - 0.36) / 0.64, 0, 1)), centre = 1 + 7 * fast;
    const at = p.at(J), y = Math.max(u.ankle, at[1]) + 13 * drive;
    const dz = ph < contact ? travel * (0.5 - ph / contact) : (raw(side, ph, a, e, w, contact) - (front + rear) / 2) * scale + 26 * drive;
    const x = side * (10 + 3 * Math.abs(Math.sin(theta))) * u.K + Math.sin(theta) * dz * u.K, z = centre + Math.cos(theta) * dz * u.K;
    p.reach(J - 2, J - 1, J, x, y, z, 0.12 * side + Math.sin(turn), 0.05, 1);
    p.orient(J, q[0], q[1], q[2], q[3]);
  }
  /** Forward place of a swinging foot in the clips, before the body leaned. */
  function raw(side, ph, a, e, w, contact) { const i = side > 0 ? 0 : 1, za = path(a, i, legPhase(gait[a].feet[i], ph, contact)); return e ? za + (path(e, i, legPhase(gait[e].feet[i], ph, contact)) - za) * w : za; }
  const paths = {};
  for (const [name] of GAITS) paths[name] = [B.footL, B.footR].map((j) => Float32Array.from({ length: 64 }, (_, i) => { p.start(); p.frame(name, i / 64); return p.at(j)[2]; }));
  function path(name, i, at) { const t = paths[name][i], x = (((at % 1) + 1) % 1) * 64, k = Math.floor(x) % 64; return t[k] + (t[(k + 1) % 64] - t[k]) * (x - Math.floor(x)); }

  /**
   * @param {import('../../protocol.js').ViewBody} b
   * @param {import('../../protocol.js').ViewFrame} f
   * @param {number} grow metres of the drawn body per 1.8 m unit
   * @param {{mood?:string, side?:number, place?:{x:number,y:number,z:number,yaw:number}}} [o] mood: 'win' 'lose' 'scorer' 'line' 'clap' 'dance'
   */
  function pose(b, f, grow = 1, o = {}) {
    const time = f.time / 1000;
    let dt = time - m.time, fresh = false;
    if (!(dt >= 0 && dt < 0.4)) { fresh = true; dt = 0; Object.assign(m, { x: b.x, y: b.y, z: b.z, vx: b.vx, vz: b.vz, vy: 0, ax: 0, az: 0, key: '', fade: 0, status: 0, act: 0, prev: 0, sq: 0, sv: 0, spin: 0, side: 0 }); }
    m.time = time;
    const h = heroOf(b.hero), act = ACTS[b.act] ?? 'none', status = STATUSES[b.status] ?? 'none', keeper = b.keeper, ball = f.ball;
    c.hero = b.hero; c.time = time; c.speed = m.speed = b.speed; c.v = b.speed / grow; c.air = b.y; c.up = h.ult?.windup ?? 0.45; c.dance = o.dance;
    out.lift = 0; out.ice = 0;
    // What the body did since the last frame.
    if (dt > 0.001) {
      m.vy = glide(m.vy, clamp((b.y - m.y) / dt, -15, 15), 30, dt);
      const s = Math.sin(m.yaw), k = Math.cos(m.yaw), ax = (b.vx - m.vx) / dt / 24, az = (b.vz - m.vz) / dt / 24;
      m.ax = glide(m.ax, clamp(ax * k - az * s, -1.2, 1.2), 9, dt); m.az = glide(m.az, clamp(ax * s + az * k, -1.2, 1.2), 9, dt);
      if (m.y > 0.12 && b.y <= 0.02) { m.sv -= Math.min(5, 2 + Math.abs(m.vy)); }
    }
    m.x = b.x; m.y = b.y; m.z = b.z; m.vx = b.vx; m.vz = b.vz;

    // Which way he looks. Wardens keep their eyes on the ball and step sideways.
    let yaw = b.yaw;
    const live = f.phase === 'play' || f.phase === 'golden' || f.phase === 'warmup' || f.phase === 'kickoff', diving = act === 'diveL' || act === 'diveR';
    if (keeper && !o.place) {
      const up = b.team === 0 ? Math.PI : 0;
      if (diving && b.speed > 1.5) yaw = Math.atan2(b.vx, b.vz) + (act === 'diveL' ? -1 : 1) * Math.PI / 2;
      else if (diving) yaw = m.yaw;
      else if (status === 'none' && ball && (act === 'none' || act === 'call' || act === 'catch' || act === 'jump') && live && !b.hasBall && Math.hypot(ball.x - b.x, ball.z - b.z) > 0.4) yaw = up + clamp(wrap(Math.atan2(ball.x - b.x, ball.z - b.z) - up), -1.25, 1.25);
      m.yaw = fresh ? yaw : m.yaw + wrap(yaw - m.yaw) * (1 - Math.exp(-(diving ? 40 : 11) * dt));
    } else m.yaw = yaw;
    if (o.place) m.yaw = o.place.yaw;
    m.yaw = wrap(m.yaw);

    // New action or status?
    if (m.act !== b.act || b.at + 0.02 < m.actAt) { if (m.act !== b.act) m.prev = m.act; m.act = b.act; }
    m.actAt = b.at;
    if (m.status !== b.status) {
      m.status = b.status; m.statusFor = 0;
      if (status === 'knocked') {
        const s = Math.sin(m.yaw), k = Math.cos(m.yaw), n = Math.hypot(b.vx, b.vz);
        if (n > 0.6) { m.dirX = (b.vx * k - b.vz * s) / n; m.dirZ = (b.vx * s + b.vz * k) / n; } else { m.dirX = 0; m.dirZ = -1; }
        // Thrown high: one more turn in the air.
        m.spin = fresh ? Math.PI / 2 : 0; m.v0 = Math.max(1.5, m.vy); m.spinTo = Math.PI / 2; m.high = 0;
      }
      if (status === 'frozen') p.save(m.frozen), (m.block = 0);
    } else m.statusFor += dt;

    // The parts of the state that decide the picture.
    const S = STATE[status], A = !S ? ACTION[act] : null, over = A?.over, mine = ball && ball.owner === b.slot && !b.keeper, bomb = mine && ball.charge === 3 && ball.fuse > 0 && ball.fuse < 1.15 && !A;
    const mood = !S && !A ? o.mood ?? '' : '', emote = !S && !A && m.emote >= 0 && time - m.emoteAt < 1.7 && time >= m.emoteAt ? EMOTES[m.emote] : null, falling = !S && !A && b.y > 0.25;
    const key = S ? status : A && !over ? act : mood && (b.speed < 0.6 || mood === 'line') ? mood : emote && b.speed < 1 ? 'emote' + m.emote : falling ? 'air' : keeper && b.hasBall ? 'hold' : 'run';
    if (key !== m.key) {
      const to = S ?? (A && !over ? A : null), was = STATE[m.key] ?? ACTION[m.key];
      if (m.key && !fresh) { p.save(m.from); m.fade = 1; m.fadeFor = to?.in ?? was?.out ?? 0.16; } else m.fade = 0;
      if (['kick', 'pass', 'lob', 'volley', 'punt', 'poke'].includes(m.key) && key === 'run') m.phase = 0.42; // the kicking foot comes down first
      if (S || A) m.sv += { kick: -1.6, volley: -1.5, punt: -1.6, pass: -0.8, lob: -1, hop: 2.4, leap: 3.2, jump: 2, blink: 3, ult: -1.5, clash: -2, slide: -0.8 }[key] ?? 0;
      m.key = key;
    }
    const alert = glide(m.ready, live && !mood ? 1 : 0, 6, dt); m.ready = fresh ? (live ? 1 : 0) : alert;

    // Base: legs always run underneath, so every overlay can fade out into them.
    const seconds = b.at;
    locomotion(b, f, grow, dt, m.ready * (keeper ? 0 : 1));
    if (keeper && (key === 'run' || key === 'hold')) keep(b, f);
    const vy0 = Math.max(2, Math.sqrt(2 * 14 * Math.max(0.3, b.y)) , Math.abs(m.vy)); m.v0 = b.y > 0.03 ? Math.max(m.air, vy0) : 0; m.air = m.v0;
    c.rise = b.y > 0.03 ? clamp(m.vy / Math.max(2, m.v0), -1, 1) : 1; c.missed = m.prev === ACTS.indexOf('slide'); c.lift = 0; c.ballY = 0;
    if (ball) { const s = Math.sin(m.yaw), k = Math.cos(m.yaw), dx = ball.x - b.x, dz = ball.z - b.z; c.ballY = ball.y - b.y; ballSpot[0] = ((dx * k - dz * s) / grow) * 100; ballSpot[1] = (c.ballY / grow) * 100; ballSpot[2] = ((dx * s + dz * k) / grow) * 100; c.ball = ballSpot; }

    if (S) {
      if (status === 'knocked') {
        const flying = b.y > 0.06;
        m.high = Math.max(m.high ?? 0, b.y);
        if (flying && m.high > 0.75) m.spinTo = Math.PI * 2.5;
        m.spin = flying ? Math.min(m.spinTo, m.spin + dt * (m.spinTo > 2 ? 8.2 : 6)) : glide(m.spin, m.spinTo - m.spin > Math.PI ? Math.PI / 2 : m.spinTo, 16, dt);
        if (!flying && m.spin > m.spinTo - 0.02 && m.spinTo > 2) { m.spin -= TAU; m.spinTo = Math.PI / 2; }
        c.fly = clamp(b.y * 2.2 + (m.spin < 1.2 ? 0.55 : 0), 0, 1); c.spin = m.spin; c.dir[0] = m.dirX; c.dir[1] = m.dirZ; c.rest = b.left;
        p.start(); p.add('idle', 0); S.fn(u, m.statusFor, c);
      } else if (status === 'frozen') {
        if (fresh || m.key !== 'frozen') { p.start(); p.add('idle', 0); S.fn(u, 0, c); p.save(m.frozen); }
        p.start(); p.add('idle', 0); p.blendFrom(m.frozen, 1);
        out.ice = Math.min(1, m.statusFor / 0.12 + (fresh ? 1 : 0)); m.block += b.speed * dt * 0.9;
        // The last moments: it cracks and shakes.
        const loose = 1 - ramp(b.left, 0.1, 0.45); u.tilt(0.03 * loose * Math.sin(time * 60), 0, 0.03 * loose * Math.cos(time * 53)); yawExtra = m.block;
      } else { p.start(); p.add('idle', 0); S.fn(u, m.statusFor, c); }
    } else if (A && !over) {
      if (act === 'header') c.lift = clamp((c.ballY / grow) - 1.78, 0, 0.75);
      if (act !== 'dash' || b.hero === 'kira') { p.start(); p.add('idle', 0); }
      A.fn(u, seconds, c);
      if (c.lift) out.lift = c.lift * grow * (1 - ramp(seconds, 0.02, 0.34));
      if (act === 'cheer' && b.speed > 2) { locomotion(b, f, grow, 0, 0); plane(u, seconds, c); out.lift = 0; }
    } else {
      if (key === 'air') { STATEFUL.hop(b); }
      else if (key === 'hold') hold(u, 9, c);
      else if (mood) feel(mood, b, time);
      else if (emote) emote(u, time - m.emoteAt, c);
      if (over) { p.hold(); A.fn(u, seconds, c); p.fade(Math.min(1, seconds / A.in)); }
      if (key === 'run') {
        if ((b.flags & FLAG.charging) && !A) charge(u, b.me && f.load ? f.load : 0.55, c);
        if ((b.flags & FLAG.slippery) && b.y < 0.1) slippery(u, ramp(c.v, 0.5, 4) * 0.85, c);
        if ((b.flags & FLAG.calling) && !A) ACTION.call.fn(u, 0, c);
        if (bomb) panic(u, 0, c);
      }
    }
    // Eyes on the ball.
    if (ball && !S && !mood && !o.place && !diving && key !== 'leap' && key !== 'dance' && key !== 'sad' && key !== 'volley' && key !== 'header' && !bomb) {
      const s = Math.sin(m.yaw), k = Math.cos(m.yaw), dx = ball.x - b.x, dz = ball.z - b.z, flat = Math.hypot(dx, dz), to = Math.atan2(dx * k - dz * s, dx * s + dz * k), far = Math.abs(to) > 2.2 ? 0 : clamp(to, -1.25, 1.25), down = clamp(Math.atan2(1.55 * grow + b.y - ball.y, Math.max(0.7, flat)), -0.75, mine ? 0.42 : 0.6);
      m.look = fresh ? far : glide(m.look, far, 9, dt); m.tilt = fresh ? down : glide(m.tilt, down, 9, dt);
      const w = key === 'run' || key === 'hold' || key === 'air' ? 1 : 0.5;
      if (key === 'run') u.back(0, m.look * 0.22 * w, 0);
      u.head(m.tilt * 0.75 * w, m.look * 0.72 * w, 0);
    } else { m.look = glide(m.look, 0, 9, dt); m.tilt = glide(m.tilt, 0, 9, dt); }

    // Glide out of the last picture. No pose ever jumps.
    if (m.fade > 0) { m.fade -= dt / m.fadeFor; if (m.fade > 0) p.blendFrom(m.from, ease(m.fade)); }

    // Squash and stretch, a damped spring.
    m.sv += (-m.sq * 420 - m.sv * 26) * dt; m.sq = clamp(m.sq + m.sv * dt, -0.3, 0.3);
    let sy = 1 + m.sq, sxz = 1 - m.sq * 0.5;
    if (status === 'pancake') { const flat = 1 - ramp(b.left, 0, 0.16), w = 1 - flat; const g = (fresh ? 1 : ramp(m.statusFor, 0, 0.07)) * w; sy *= 1 - 0.83 * g; sxz *= 1 + 0.42 * g; }
    if (act === 'blink' && !S) { const g = 1 - ramp(b.at, 0, 0.16); sy *= 1 + 0.55 * g; sxz *= 1 - 0.6 * g; }
    out.sx = sxz; out.sy = sy; out.sz = sxz; out.yaw = m.yaw + yawExtra; yawExtra = 0;
    return out;
  }
  let yawExtra = 0;
  const STATEFUL = { hop: (b) => { ACTION.hop.fn(u, 0, c); } };
  /** Warden waiting: gloves ready, knees bent, small steps. */
  function keep(b, f) {
    const slow = 1 - ramp(c.v, 2.6, 5.5);
    if (b.hasBall || slow < 0.02) return;
    p.hold();
    const s = Math.sin(c.time * 3.1 + slot), near = f.ball ? 1 - ramp(Math.hypot(f.ball.x - b.x, f.ball.z - b.z), 9, 22) : 0;
    u.hips(2 * s, -5 - 7 * near, 0); u.back(0.12 + 0.12 * near);
    if (c.v < 0.4) u.stance(24, 4, 0.4);
    const e = 0.08 * s; u.arm(1, [0.85, -0.45 + e, 0.35], [0.45, 0.2 + 0.35 * near, 0.85]); u.arm(-1, [0.85, -0.45 - e, 0.35], [0.45, 0.2 + 0.35 * near, 0.85]);
    p.fade(slow);
  }
  function feel(mood, b, time) {
    if (b.speed > 0.6 && mood !== 'line') { if (mood === 'scorer') plane(u, 0, c); else if (mood === 'win') cheerRun(u, 0, c); else if (mood === 'lose') { u.back(0.2); u.head(0.3); } return; }
    if (mood === 'scorer' || mood === 'dance') { p.start(); p.add('idle', 0); dance(u, time - (m.mood || 0), c); }
    else if (mood === 'win') { p.start(); p.add('idle', 0); fistPump(u, time + slot * 0.21, c); }
    else if (mood === 'lose') { p.start(); p.add('idle', 0); sad(u, time, c); }
    else if (mood === 'clap') { p.start(); p.add('idle', c.time * 0.35); clap(u, time, c); }
    else if (mood === 'line') { if (b.speed < 0.3) { p.start(); p.add('idle', c.time * 0.35); signature(u, time, c); } }
  }
  return { u, m, out, pose, gait, get key() { return m.key; }, emote(id, time) { m.emote = id < EMOTES.length ? id : -1; m.emoteAt = time; } };
}
export { isKeeper };
