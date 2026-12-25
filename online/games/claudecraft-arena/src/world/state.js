// What the arena is doing, worked out from the frame and its events: gates, crowd, closing fire, stone ring, darkness, lion eyes.
// Plain numbers, no three.js. Every part has update(frame, dt), so somebody who joins late sees the same picture.
import { FIELD } from '../data/arenas.js';
import { RING } from '../data/rules.js';
import { clamp01, smooth } from './layout.js';

/** Moves a value towards a goal: half the way in `half` seconds. */
export const ease = (value, goal, half, dt) => goal + (value - goal) * 2 ** (-dt / half);

export const GATE = { rise: 2.2, fall: 1.5, early: 0.7, lift: 2.42, last: 1.02 };
/** @param {number} open 0..1 @param {number} time seconds, for the shaking @param {boolean} moving @returns {{ lower: number, upper: number }} metres above the closed place */
export function gateLift(open, time = 0, moving = false) {
  const t = smooth(open / 0.68), n = smooth((open - 0.55) / 0.45), shake = moving ? Math.sin(time * 61) * 0.01 + Math.sin(time * 97) * 0.006 : 0;
  return { lower: t * GATE.lift + n * GATE.last + shake, upper: n * GATE.last + shake * 0.5 };
}
/** [south (z > 0, team 0), north]. `open` 0..1, `moving` for sound and dust. */
export function createGates() {
  const gates = [{ open: 0, moving: false, until: 0 }, { open: 0, moving: false, until: 0 }];
  let phase = '', since = 0, time = 0, first = true;
  return {
    gates,
    /** The gate at this side (sign of z) stays up for some seconds. No side = both. */
    raise(z, seconds) {
      if (!(z < 0)) gates[0].until = Math.max(gates[0].until, time + seconds);
      if (!(z > 0)) gates[1].until = Math.max(gates[1].until, time + seconds);
    },
    onEvent(e) {
      if (e.name === 'round' && e.kind === 'go') this.raise(0, 2.6);
      if (e.name === 'stage' && e.kind === 'warn' && Math.abs(e.z) > 1) this.raise(e.z, 4.5);
      if (e.name === 'stage' && e.kind === 'barrels') this.raise(e.z, 2.6);
    },
    update(frame, dt) {
      const m = frame.match;
      time += dt;
      since = m.phase === phase ? since + dt : 0;
      phase = m.phase;
      const all = (phase === 'intro' && since >= GATE.early) || (m.mode === 'rush' && phase === 'fight') || (phase === 'fight' && (m.round ?? 1) <= 1 && frame.clock >= 0 && frame.clock < 3.4);
      for (const g of gates) {
        const goal = all || g.until > time ? 1 : 0, old = g.open;
        if (first) g.open = phase === 'intro' ? 0 : goal;
        else g.open = goal > g.open ? Math.min(1, g.open + dt / GATE.rise) : Math.max(goal, g.open - dt / GATE.fall);
        g.moving = g.open !== old && !first;
      }
      first = false;
    },
  };
}

/** Fire wall: radius of the frame, but it lights up and goes out softly. */
export function createBurn() {
  const s = { radius: 99, power: 0, flicker: 0 };
  s.update = (frame, dt) => {
    const on = frame.fire < 90;
    if (on) s.radius = s.power < 0.01 ? frame.fire : ease(s.radius, frame.fire, 0.06, dt);
    s.power = clamp01(s.power + (on ? dt / 1.4 : -dt / 0.8));
    if (!s.power) s.radius = 99;
    s.flicker = Math.sin(frame.time * 11) * 0.5 + Math.sin(frame.time * 17.3 + 1) * 0.3 + Math.sin(frame.time * 5.1) * 0.2;
  };
  return s;
}
/** Is this point of the fire wall on the sand? The wall starts outside the fence and only shows where the circle has reached the floor. */
export const onFloor = (x, z, margin = 0.4) => (x / (FIELD.rx + margin)) ** 2 + (z / (FIELD.rz + margin)) ** 2 < 1;

/** Who stands in the circle: null nobody, 'many' contested, else the side (team, or slot in free-for-all). Same rule as src/sim/ring.js. */
export function holder(frame) {
  const { ring, ffa } = frame.match;
  let who = null;
  for (const u of frame.units) {
    if (!u.on || u.hp <= 0 || u.form !== 'fighter' || Math.hypot(u.x - ring.x, u.z - ring.z) > RING.radius) continue;
    const side = ffa ? u.slot : u.team;
    if (who !== null && who !== side) return 'many';
    who = side;
  }
  return who;
}
/** @param {(side: number) => number[]} colorOf linear rgb of a side */
export function createRing(colorOf) {
  const s = { x: 0, z: 0, power: 0, contested: 0, color: [1, 0.86, 0.62], next: { x: 0, z: 0, power: 0 }, who: null };
  const idle = [0.95, 0.78, 0.5], white = [1.5, 1.5, 1.6];
  s.update = (frame, dt) => {
    const m = frame.match, ring = m.mode === 'ring' ? m.ring : null, on = ring && m.phase !== 'none' && m.phase !== 'over';
    if (ring) {
      // A new place: go out here, light up there.
      if (Math.hypot(ring.x - s.x, ring.z - s.z) > 0.1) {
        if (s.power < 0.05) (s.x = ring.x), (s.z = ring.z);
        else s.power = Math.max(0, s.power - dt * 4);
      } else s.power = clamp01(s.power + (on ? dt * 1.6 : -dt * 2));
      if (ring.next) (s.next.x = ring.next[0]), (s.next.z = ring.next[1]);
      s.next.power = clamp01(s.next.power + (ring.next ? dt * 2.5 : -dt * 4));
      s.who = holder(frame);
    } else {
      s.power = clamp01(s.power - dt * 2);
      s.next.power = clamp01(s.next.power - dt * 3);
      s.who = null;
    }
    const goal = s.who === 'many' ? white : s.who === null ? idle : colorOf(s.who);
    s.contested = ease(s.contested, s.who === 'many' ? 1 : 0, 0.12, dt);
    for (let i = 0; i < 3; i++) s.color[i] = ease(s.color[i], goal[i], 0.12, dt);
  };
  return s;
}

/** Darkness for ultimates and the Hour of Night: falls quickly, comes back by itself after ms (0 or nothing: stays until dim(0)). */
export function createDim() {
  const s = { value: 0, goal: 0, until: Infinity, time: 0 };
  s.set = (share, ms = 0) => {
    // Two spells at once: the darker one wins, the longer one decides when it ends.
    const busy = s.goal > 0 && s.until > s.time, end = ms > 0 ? s.time + Math.max(0.1, ms / 1000 - 0.45) : Infinity;
    if (share <= 0) return (s.goal = 0), (s.until = Infinity), undefined;
    s.until = busy ? Math.max(s.until === Infinity ? 0 : s.until, end) : end;
    s.goal = clamp01(busy ? Math.max(share, s.goal) : share);
  };
  s.update = (dt) => {
    s.time += dt;
    if (s.time >= s.until) (s.goal = 0), (s.until = Infinity);
    s.value = ease(s.value, s.goal, s.goal > s.value ? 0.07 : 0.16, dt);
    if (Math.abs(s.value - s.goal) < 0.002) s.value = s.goal;
  };
  return s;
}

/** How loud the crowd is: 0 stands and sways, 1 everybody jumps. Single moments send a wave from the place where it happened. */
export const CHEER = { pop: 0.4, bonk: 0.6, fall: 0.9, goal: 1, crown: 0.7, hush: 0.35, ult: 0.5, eat: 0.3, hatch: 0.25 };
export function createCheer() {
  const s = { heat: 0, burst: 0, side: 0, wave: { angle: 0, age: 9 } };
  s.onEvent = (e, frame) => {
    let n = CHEER[e.name] ?? 0;
    if (e.name === 'pop' && e.how === 'friend') n = 0.7;
    if (e.name === 'hush' && !e.ok) n = 0.15;
    if (e.name === 'ult' && !e.on) n = 0;
    if (e.name === 'round') n = { intro: 0.7, go: 0.8, end: 1, over: 1 }[e.kind] ?? 0;
    if (e.name === 'stage') n = { warn: 0.4, barrels: 0.6, roar: 0.8, boo: 0.5, drumstick: 0.3, overtime: 0.8, burn: 0.7 }[e.kind] ?? 0.2;
    if (!n) return;
    s.burst = Math.max(s.burst, n);
    if (n >= 0.6) {
      const u = frame?.units?.[e.to ?? e.by], x = e.x ?? u?.x ?? 0, z = e.z ?? u?.z ?? 1;
      s.wave = { angle: Math.atan2(x, z || 1e-3), age: 0 };
    }
  };
  s.update = (frame, dt) => {
    s.burst = Math.max(0, s.burst - dt * 0.42);
    s.wave.age += dt;
    const party = frame.match.phase === 'over' || frame.match.phase === 'end' ? 0.75 : 0;
    s.heat = ease(s.heat, clamp01(Math.max(frame.heat ?? 0, party) * 0.8 + s.burst * 0.7), 0.1, dt);
  };
  return s;
}

/** Eyes of the lion statues: glow during the warning, blaze during the roar. Only the statue that will roar, if we know which. */
export function createEyes() {
  const s = { value: 0, goal: 0, until: 0, time: 0 };
  s.onEvent = (e) => {
    if (e.name !== 'stage') return;
    if (e.kind === 'warn') (s.goal = 0.75), (s.until = s.time + e.ms / 1000 + 0.3);
    if (e.kind === 'roar') (s.goal = 1.6), (s.until = s.time + Math.max(0.6, e.ms / 1000));
  };
  s.update = (dt) => {
    s.time += dt;
    if (s.time > s.until) s.goal = 0;
    s.value = ease(s.value, s.goal, s.goal > s.value ? 0.18 : 0.5, dt);
    if (s.value < 0.004) s.value = 0;
  };
  return s;
}
