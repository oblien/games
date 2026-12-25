// The rules of Pearl Raid as a plain simulation. No DOM, no three.js, no Math.random, no Date. Runs on the host and in Node.
// Everything in the state except `reef` and `layout` is plain JSON. Time `t` is seconds since the round began.
import { createRng } from '../../../../shared/rng.js';
import { TICK, SIZES, ROUND, FISH, RAM, PEARL, CLAM, GIANT, NEST, SHARK, EEL, HUNTER, CURRENT } from '../tune.js';
import { reefFor } from './layout.js';
import { swimFish, swimShark, tumble, forward, speedOf } from './swim.js';
import { clamp, smooth } from './reef.js';

export const DAY = 0, DUSK = 1, NIGHT = 2, OVER = 3;
const V = { x: 0, y: 0, z: 0 }, STILL = { yaw: 0, pitch: 0, fwd: 0, side: 0, up: 0, sprint: false };
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const worth = (bag) => bag.reduce((s, k) => s + k, 0);

/** @param {{seed:number, size:string, players:{skill?:number, person?:boolean}[], rules?:object, roll?:number, reef?:object, layout?:object}} o */
export function createWorld({ seed, size, players, rules = {}, roll = seed, reef, layout }) {
  const S = SIZES[size], made = reef ? { reef, layout } : reefFor(seed, S);
  const w = {
    seed, size, S, ...made, rng: createRng(roll * 9973 + 3), rules: { day: ROUND.day, dusk: ROUND.dusk, night: ROUND.night, double: 2, shark: true, hunter: true, eels: true, giant: true, rob: true, slam: true, ...rules },
    t: 0, tick: 0, phase: DAY, fish: [], nests: [], clams: [], loose: [], eels: [], giant: { until: 0, next: GIANT.first, full: false }, hunter: null, nextLoose: 1, shark: -1, events: [], trail: [],
  };
  w.nests = made.layout.nests.map(() => ({ n: 0, alarm: 0, angry: 0 }));
  w.clams = made.layout.clams.map((_, i) => ({ full: PEARL.white, shut: 0, grow: 0, head: -1, i }));
  w.eels = made.layout.holes.map(() => ({ arm: 0, rest: 0, at: -1 }));
  players.forEach((p, i) => { if (p) w.fish[i] = newFish(w, i, p); });
  return w;
}
function newFish(w, i, p) {
  const f = {
    i, person: !!p.person, skill: p.skill ?? 0.6, team: p.team ?? i, shark: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, pitch: 0, view: 0, tilt: 0,
    breath: 1, winded: false, bag: [], ram: 0, cool: 0, rx: 0, ry: 0, rz: 0, lock: -1, spent: false, held: 0, trap: 0, safe: 1.5, gone: 0, cover: 0, pick: 0, pickAt: -1, store: 0, rob: 0, robAt: -1, robbed: 0, by: -1, epoch: 0,
    st: { white: 0, black: 0, stored: 0, rams: 0, hits: 0, hurt: 0, spilled: 0, robbed: 0, lost: 0, slams: 0, trapped: 0, bites: 0, eaten: 0, stuns: 0, dodges: 0, best: 0 },
  };
  home(w, f);
  return f;
}
/** Back into the own nest */
export function home(w, f) {
  const h = w.layout.nests[f.i];
  Object.assign(f, { x: h.x, y: h.y, z: h.z, vx: 0, vy: 0, vz: 0, yaw: Math.atan2(h.x, h.z), pitch: 0, breath: 1, ram: 0, held: 0, trap: 0, pick: 0, pickAt: -1 });
  f.view = f.yaw; f.tilt = 0; f.epoch = (f.epoch + 1) & 7;
}
const emit = (w, name, data) => w.events.push([name, data]);
export const alive = (f) => f && f.gone <= 0;
/** Ranking, best first. Only pearls that are home count. */
export const ranking = (w) => w.fish.filter(Boolean).sort((a, b) => w.nests[b.i].n - w.nests[a.i].n || worth(b.bag) - worth(a.bag) || a.i - b.i);
export const pearlAt = (w, i, out = { x: 0, y: 0, z: 0 }) => {
  const c = i < w.clams.length ? w.layout.clams[i] : w.layout.giant, h = i < w.clams.length ? CLAM.height : 0;
  out.x = c.x + c.nx * h; out.y = c.y + c.ny * h; out.z = c.z + c.nz * h;
  return out;
};
/** Does a current run here? Metres per second, written into out. */
export function currentAt(w, x, y, z, out) {
  out.x = out.y = out.z = 0;
  for (const loop of w.layout.currents) {
    let best = CURRENT.r * CURRENT.r, k = -1;
    for (let i = 0; i < loop.length; i++) { const p = loop[i], d = (p.x - x) ** 2 + (p.y - y) ** 2 + (p.z - z) ** 2; if (d < best) { best = d; k = i; } }
    if (k < 0) continue;
    const a = loop[k], b = loop[(k + 1) % loop.length], L = far(a, b) || 1, s = (CURRENT.push * smooth(CURRENT.r, CURRENT.r * 0.45, Math.sqrt(best))) / L;
    out.x += (b.x - a.x) * s; out.y += (b.y - a.y) * s; out.z += (b.z - a.z) * s;
  }
  return out;
}

/** Whom a dash would catch: closest to the middle of the view inside the cone. -1 for nobody. */
export function lockOn(w, f, yaw, pitch, where = w.fish) {
  forward(yaw, pitch, V);
  let best = -1, score = 1e9;
  for (const o of where) {
    if (!alive(o) || o.i === f.i || o.team === f.team || o.safe > 0) continue;
    const x = o.x - f.x, y = o.y - f.y, z = o.z - f.z, d = Math.hypot(x, y, z);
    if (d > RAM.reach + (o.shark ? 0.4 : 0)) continue;
    const a = Math.acos(clamp((x * V.x + y * V.y + z * V.z) / (d || 1), -1, 1));
    if (a < RAM.cone && a + d * 0.25 < score) { score = a + d * 0.25; best = o.i; }
  }
  return best;
}
/** The one attack button: dash as a fish, lunge as the shark. */
export function press(w, f, yaw, pitch) {
  if (!alive(f) || f.held > 0 || f.trap > 0 || f.cool > 0 || w.phase === OVER) return false;
  if (f.shark) { f.ram = SHARK.time; f.cool = SHARK.cool; f.spent = false; emit(w, 'lunge', { i: f.i }); return true; }
  forward(yaw, pitch, V);
  f.lock = lockOn(w, f, yaw, pitch);
  Object.assign(f, { ram: RAM.time, cool: RAM.cool, spent: false, rx: V.x, ry: V.y, rz: V.z, pick: 0 });
  f.st.rams++;
  emit(w, 'dash', { i: f.i, at: f.lock });
  return true;
}

/** One tick. think(w, fish, dt) gives the wish of everybody who is not a person: { yaw, pitch, fwd, side, up, sprint, press } */
export function stepWorld(w, dt, think) {
  w.tick++; w.t += dt;
  clock(w);
  for (const f of w.fish) {
    if (!f) continue;
    for (const k of ['cool', 'safe']) if (f[k] > 0) f[k] = Math.max(0, f[k] - dt);
    if (f.gone > 0) { f.gone -= dt; if (f.gone <= 0) { f.gone = 0; f.safe = SHARK.safe; home(w, f); emit(w, 'back', { i: f.i }); } continue; }
    f.px = f.x; f.py = f.y; f.pz = f.z;
    if (f.trap > 0) { f.trap -= dt; f.vx = f.vy = f.vz = 0; if (f.trap <= 0) emit(w, 'loose', { i: f.i }); continue; }
    if (f.held > 0) { f.held -= dt; tumble(f, dt, w.reef, w.S.R, f.shark ? SHARK.body : FISH.body); if (f.held <= 0) f.epoch = (f.epoch + 1) & 7; continue; }
    if (f.person) continue; // moved by claimPose()
    const want = think?.(w, f, dt) ?? STILL;
    if (want.press) press(w, f, want.yaw, want.pitch);
    f.view = want.yaw; f.tilt = want.pitch;
    move(w, f, want, dt);
  }
  if (w.tick % 6 === 0) for (const f of w.fish) if (alive(f)) f.cover = inNest(w, f) ? 1 : w.reef.shelter(f.x, f.y, f.z);
  if (w.phase === OVER) return;
  rams(w);
  if (w.shark >= 0) bites(w, w.fish[w.shark]);
  if (w.rules.hunter) hunter(w, dt);
  if (w.rules.eels) eels(w, dt);
  clams(w, dt);
  loose(w, dt);
  nests(w, dt);
  w.trail.push(w.fish.map((f) => f && { i: f.i, x: f.x, y: f.y, z: f.z, vx: f.vx, vy: f.vy, vz: f.vz }));
  if (w.trail.length > 24) w.trail.shift();
}
export function move(w, f, want, dt) {
  if (f.shark) return swimShark(f, want, dt, w.reef, w.S.R);
  const aim = f.ram > 0 && f.lock >= 0 && alive(w.fish[f.lock]) ? w.fish[f.lock] : null;
  swimFish(f, want, dt, w.reef, w.S.R, f.bag.length, currentAt(w, f.x, f.y, f.z, { x: 0, y: 0, z: 0 }), aim);
}
const inNest = (w, f) => far(f, w.layout.nests[f.i]) < NEST.r;

function clock(w) {
  const { day, dusk, night } = w.rules, t = w.t;
  if (w.phase === DAY && t >= day) {
    w.phase = DUSK;
    if (w.rules.shark) {
      const order = ranking(w), people = order.filter((f) => f.person), last = (people.length > 1 ? people : order).at(-1);
      w.shark = last.i;
      emit(w, 'dusk', { shark: last.i });
    }
  } else if (w.phase === DUSK && t >= day + dusk) {
    w.phase = NIGHT;
    const f = w.fish[w.shark];
    if (f) { if (f.bag.length) { w.nests[f.i].n += worth(f.bag); f.bag = []; } Object.assign(f, { shark: true, gone: 0, held: 0, trap: 0, ram: 0, cool: 1.5, safe: 0, vy: 1.5 }); f.y = Math.min(f.y + 0.3, 3); }
    emit(w, 'night', { shark: w.shark });
  } else if (w.phase === NIGHT && t >= day + dusk + night) { w.phase = OVER; emit(w, 'over', {}); }
}

/** Throw pearls off a string into the water */
export function spill(w, f, count, dx, dy, dz) {
  for (let k = 0; k < count && f.bag.length; k++) {
    const kind = f.bag.pop(), a = w.rng() * 6.283, s = w.rng.range(0.5, 1.2);
    if (w.loose.length >= PEARL.max) w.loose.shift();
    w.loose.push({ id: (w.nextLoose = (w.nextLoose % 31) + 1), kind, x: f.x, y: f.y, z: f.z, vx: dx * 0.9 + Math.cos(a) * s, vy: dy * 0.5 + w.rng.range(0.5, 1.2), vz: dz * 0.9 + Math.sin(a) * s, t: 0, by: f.i });
    f.st.spilled += kind;
  }
}
/** Knock somebody over. count: pearls that fly off */
export function knock(w, f, by, dx, dy, dz, { stun = RAM.stun, push = RAM.push, count = 0 } = {}) {
  spill(w, f, count, dx, dy, dz);
  Object.assign(f, { vx: dx * push, vy: dy * push + 0.7, vz: dz * push, held: stun, trap: 0, ram: 0, pick: 0, safe: stun + RAM.safe, by, epoch: (f.epoch + 1) & 7 });
  f.st.hurt++;
}
function rams(w) {
  for (const f of w.fish) {
    if (!alive(f) || f.shark || f.spent || (f.ram <= 0 && !f.tail)) continue;
    f.tail = f.ram > 0; // the last step of a dash still counts
    for (const o of w.fish) {
      if (!alive(o) || o === f || o.team === f.team || o.safe > 0) continue;
      if (o.shark) { sharkRam(w, f, o); continue; }
      if (sweep(f, o) > RAM.hit) continue;
      strike(w, f, o);
      break;
    }
  }
}
/** Smallest distance of two moving bodies during this step */
function sweep(a, b) {
  const x = a.px - b.px, y = a.py - b.py, z = a.pz - b.pz, u = a.x - b.x - x, v = a.y - b.y - y, q = a.z - b.z - z, L = u * u + v * v + q * q;
  const s = L > 1e-9 ? clamp(-(x * u + y * v + z * q) / L) : 0;
  return Math.hypot(x + u * s, y + v * s, z + q * s);
}
export function strike(w, f, o) {
  f.spent = true;
  if (o.ram > 0 && f.rx * o.rx + f.ry * o.ry + f.rz * o.rz < -0.2) {
    // Head on: both bounce, nobody loses anything.
    o.spent = true;
    for (const [a, s] of [[f, -1], [o, -1]]) { a.vx = a.rx * s * 1.6; a.vy = a.ry * s + 0.4; a.vz = a.rz * s * 1.6; a.held = 0.35; a.ram = 0; a.epoch = (a.epoch + 1) & 7; }
    return emit(w, 'clash', { i: f.i, at: o.i });
  }
  const n = Math.ceil(o.bag.length * 0.5), freed = o.trap > 0;
  f.st.hits++;
  knock(w, o, f.i, f.rx, f.ry, f.rz, { count: n });
  f.ram = 0; f.vx = -f.rx * 0.8; f.vy = 0.3; f.vz = -f.rz * 0.8;
  emit(w, 'hit', { i: f.i, at: o.i, n, freed });
}
function sharkRam(w, f, s) {
  // Only the tail hurts it: the back half of the body.
  forward(s.yaw, s.pitch, V);
  const tx = s.x - V.x * SHARK.tail, ty = s.y - V.y * SHARK.tail, tz = s.z - V.z * SHARK.tail;
  if (Math.hypot(f.x - tx, f.y - ty, f.z - tz) > 0.36) return;
  f.spent = true; f.st.stuns++;
  const nest = w.nests[s.i];
  s.held = SHARK.stun; s.ram = 0; s.safe = SHARK.stun + 1.5; s.vx = f.rx; s.vy = 0.5; s.vz = f.rz; s.epoch = (s.epoch + 1) & 7;
  f.ram = 0; f.vx = -f.rx * 1.2; f.vy = 0.6; f.vz = -f.rz * 1.2;
  let spat = 0;
  if (nest.n > 0) { nest.n -= 1; spat = 1; const bag = s.bag; s.bag = [1]; spill(w, s, 1, -V.x, 0.4, -V.z); s.bag = bag; }
  emit(w, 'tail', { i: f.i, at: s.i, n: spat });
}
function bites(w, s) {
  if (!alive(s) || s.held > 0 || w.phase !== NIGHT) return;
  forward(s.yaw, s.pitch, V);
  const reach = s.ram > 0 ? SHARK.bite : SHARK.bite * 0.55, m = { x: s.x + V.x * SHARK.mouth, y: s.y + V.y * SHARK.mouth, z: s.z + V.z * SHARK.mouth };
  for (const f of w.fish) {
    if (!alive(f) || f === s || f.safe > 0 || f.team === s.team) continue;
    const d = far(f, m);
    if (s.ram > 0 && d < 0.7 && !s.spent) { f.near = w.t; }
    if (d > reach || f.cover >= SHARK.cover) continue;
    const nest = w.nests[f.i], take = Math.min(nest.n, clamp(Math.ceil(nest.n * SHARK.quarter), 1, SHARK.most)), got = worth(f.bag) + take;
    nest.n -= take; w.nests[s.i].n += got;
    f.bag = []; f.gone = SHARK.gone; f.trap = f.held = 0; f.by = s.i; f.st.eaten++; f.st.lost += got; s.st.bites++; s.spent = true; f.near = 0;
    emit(w, 'bite', { i: s.i, at: f.i, n: got });
  }
}
function hunter(w, dt) {
  const T = HUNTER;
  if (!w.hunter) {
    if (w.phase !== DAY || w.t < T.at || w.t > T.at + T.stay) return;
    const a = w.rng() * 6.283;
    w.hunter = { x: Math.cos(a) * w.S.R, y: 2.8, z: Math.sin(a) * w.S.R, vx: 0, vy: 0, vz: 0, yaw: a, pitch: 0, breath: 1, ram: 0, state: 0, wait: 2, aim: 0, at: -1 };
    emit(w, 'hunter', {});
  }
  const h = w.hunter;
  if (w.t > T.at + T.stay || w.phase !== DAY) { w.hunter = null; return emit(w, 'hunterGone', {}); }
  h.wait -= dt;
  if (h.state === 0) {
    // It wants the longest string. In cover nobody is interesting.
    let best = -1, score = 0.5;
    for (const f of w.fish) if (alive(f) && f.cover < SHARK.cover && f.safe <= 0) { const s = 1 + f.bag.length * 1.6 - far(f, h) * 0.35; if (s > score) { score = s; best = f.i; } }
    h.at = best;
  }
  const f = w.fish[h.at], goal = f ?? { x: 0, y: 2.6, z: 0 }, d = far(goal, h);
  const yaw = Math.atan2(h.x - goal.x, h.z - goal.z), pitch = Math.asin(clamp((goal.y - h.y) / (d || 1), -1, 1));
  if (h.state === 0 && f && d < 2.4 && h.wait <= 0) { h.state = 1; h.aim = T.aim; emit(w, 'aim', { at: h.at }); }
  else if (h.state === 1) { h.aim -= dt; if (!alive(f) || f.cover >= SHARK.cover) { h.state = 0; h.wait = 1.5; } else if (h.aim <= 0) { h.state = 2; h.ram = T.time; h.spent = false; emit(w, 'strike', { at: h.at }); } }
  else if (h.state === 2 && h.ram <= 0) { h.state = 0; h.wait = T.rest; }
  swimShark(h, { yaw, pitch, fwd: h.state === 1 ? 0.35 : 1 }, dt, w.reef, w.S.R, T);
  if (h.state === 2 && !h.spent) for (const o of w.fish) if (alive(o) && o.safe <= 0 && o.cover < SHARK.cover && far(o, h) < T.bite + T.size * 0.4) {
    h.spent = true;
    forward(h.yaw, h.pitch, V);
    knock(w, o, -1, V.x, V.y, V.z, { stun: 1, count: o.bag.length });
    emit(w, 'pike', { at: o.i });
    break;
  }
}
function eels(w, dt) {
  w.layout.holes.forEach((h, k) => {
    const e = w.eels[k];
    e.rest -= dt;
    let at = null, best = EEL.reach;
    if (e.rest <= 0) for (const f of w.fish) if (alive(f) && !f.shark && f.safe <= 0) { const d = far(f, h); if (d < best && (f.x - h.x) * h.nx + (f.y - h.y) * h.ny + (f.z - h.z) * h.nz > 0.05) { best = d; at = f; } }
    e.arm = at ? e.arm + dt : Math.max(0, e.arm - dt * 1.5); e.at = at ? at.i : -1;
    if (e.arm < EEL.arm) return;
    e.arm = 0; e.rest = EEL.rest;
    const L = best || 1;
    knock(w, at, -2, (at.x - h.x) / L, (at.y - h.y) / L, (at.z - h.z) / L, { count: Math.ceil(at.bag.length / 2) });
    emit(w, 'eel', { k, at: at.i });
  });
}

const P = { x: 0, y: 0, z: 0 };
function clams(w, dt) {
  const g = w.giant;
  if (w.rules.giant && w.phase !== OVER) {
    if (g.next && w.t >= g.next - GIANT.warn && !g.told) { g.told = true; emit(w, 'horn', {}); }
    if (g.next && w.t >= g.next) { g.until = g.next + GIANT.open; g.full = true; g.told = false; g.next += GIANT.every; g.shut = 0; emit(w, 'giant', {}); }
    if (g.until && w.t > g.until) { g.until = 0; g.full = false; }
  }
  for (let i = 0; i <= w.clams.length; i++) {
    const giant = i === w.clams.length, c = giant ? g : w.clams[i];
    if (!giant && !c.full && w.t >= c.grow) c.full = PEARL.white;
    pearlAt(w, i, P);
    let loud = null, head = null;
    for (const f of w.fish) {
      if (!alive(f) || f.shark || f.held > 0 || f.trap > 0) continue;
      const d = far(f, P), v = speedOf(f);
      if (d < CLAM.touch + (giant ? 0.1 : 0) && v < CLAM.slow && c.full && c.shut < w.t && f.bag.length < FISH.string) { if (!head || f.pick > head.pick) head = f; }
      else { if (f.pickAt === i) { f.pick = 0; f.pickAt = -1; } if (v > CLAM.loud && d < CLAM.hear) loud = f; }
    }
    c.head = head ? head.i : -1;
    if (loud && c.full && c.shut < w.t) {
      c.shut = w.t + CLAM.shut;
      if (head && w.rules.slam) { head.trap = CLAM.trap; head.pick = 0; head.pickAt = -1; head.st.trapped++; loud.st.slams++; head.by = loud.i; head.epoch = (head.epoch + 1) & 7; emit(w, 'slam', { i: loud.i, at: head.i, c: i }); }
      else emit(w, 'shut', { c: i, i: loud.i });
      continue;
    }
    if (!head) continue;
    head.pickAt = i; head.pick += dt;
    if (head.pick < CLAM.pick * (giant ? 1.6 : 1)) continue;
    const kind = giant ? PEARL.black : c.full;
    head.bag.push(kind); head.pick = 0; head.pickAt = -1; head.st[kind > 1 ? 'black' : 'white']++;
    if (giant) { g.full = false; g.until = 0; } else { c.full = 0; c.grow = w.t + w.rng.range(...CLAM.grow); }
    emit(w, 'pick', { i: head.i, c: i, k: kind });
  }
}
function loose(w, dt) {
  const N = { x: 0, y: 1, z: 0 };
  for (let k = w.loose.length - 1; k >= 0; k--) {
    const p = w.loose[k], s = Math.exp(-1.6 * dt);
    p.t += dt; p.vx *= s; p.vy = p.vy * s - 0.9 * dt; p.vz *= s;
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    const d = w.reef.dist(p.x, p.y, p.z);
    if (d < 0.03) { w.reef.normal(p.x, p.y, p.z, N); const a = p.vx * N.x + p.vy * N.y + p.vz * N.z; p.x += N.x * (0.03 - d); p.y += N.y * (0.03 - d); p.z += N.z * (0.03 - d); if (a < 0) { p.vx -= N.x * a * 1.3; p.vy -= N.y * a * 1.3; p.vz -= N.z * a * 1.3; } p.vx *= 0.94; p.vz *= 0.94; }
    let got = null;
    if (p.t > PEARL.wait) for (const f of w.fish) if (alive(f) && !f.shark && f.held <= 0 && f.trap <= 0 && f.bag.length < FISH.string && (p.by !== f.i || p.t > PEARL.own) && far(f, p) < PEARL.grab) { got = f; break; }
    if (got) { got.bag.push(p.kind); w.loose.splice(k, 1); if (p.by !== got.i) got.st.robbed += p.kind; emit(w, 'grab', { i: got.i, k: p.kind, from: p.by }); }
    else if (p.t > PEARL.life) { w.loose.splice(k, 1); emit(w, 'gone', { id: p.id }); }
  }
}
function nests(w, dt) {
  for (const f of w.fish) {
    if (!alive(f) || f.shark || f.held > 0 || f.trap > 0) continue;
    const mine = inNest(w, f);
    if (mine && f.bag.length) {
      f.store -= dt;
      if (f.store <= 0) {
        f.store = NEST.store;
        const kind = f.bag.shift(), n = kind * (w.phase === NIGHT ? w.rules.double : 1);
        w.nests[f.i].n += n; f.st.stored += n; emit(w, 'store', { i: f.i, k: kind, n });
      }
    }
    if (!w.rules.rob) continue;
    let at = -1;
    if (!mine) for (const o of w.fish) if (o && o.team !== f.team && far(f, w.layout.nests[o.i]) < NEST.r) at = o.i;
    if (at < 0) { f.rob = Math.max(0, f.rob - dt * 0.7); f.robbed = Math.min(f.robbed, f.rob); f.robAt = -1; continue; }
    const nest = w.nests[at];
    if (f.robAt !== at) { f.robAt = at; f.rob = f.robbed = 0; }
    f.rob += dt;
    const sting = nest.angry > w.t ? 0.25 : NEST.sting;
    if (f.rob - f.robbed >= NEST.rob && nest.n > NEST.safe && f.bag.length < FISH.string) {
      f.robbed = f.rob; nest.n -= 1; f.bag.push(1); f.st.robbed++; w.fish[at].st.lost++; nest.alarm = w.t + 2.5; emit(w, 'rob', { i: f.i, at });
    }
    if (f.rob >= sting) {
      const h = w.layout.nests[at], L = far(f, h) || 1;
      nest.angry = w.t + NEST.angry; f.rob = f.robbed = 0;
      knock(w, f, -3, (f.x - h.x) / L, 0.3, (f.z - h.z) / L, { stun: 0.7, push: 3, count: 0 });
      emit(w, 'sting', { i: f.i, at });
    }
  }
}
export { TICK };
