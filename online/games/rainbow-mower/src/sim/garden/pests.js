// What the garden does against the crew: moles, weed hearts and Old Bramble. System of the Big Garden.
import { GARDEN, GRASS } from '../../content-garden.js';
import { distAt } from '../arenas.js';
import { MOWN } from '../lawn.js';
import { sawAt } from '../drive.js';
import { walk } from '../goose.js';
import { strikes, strikeGap } from '../arena-events.js';
import { addMover, dropMover, earn, emit, flying, live, packSize, toss, tower } from '../world.js';
import { isOpen, openBed, pop, regrow, share } from './beds.js';
import { ropes, ropeGap } from './rope.js';

const near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const kind = (w, name) => w.movers.filter((o) => o.kind === name);
const busy = (m) => m.stun > 0 || flying(m);
/** Mowers whose BOOST (dash, landing or thrown saw) reaches o in this step. Every BOOST counts once per target. */
function boosted(w, o, size) {
  const out = [];
  o.hits ??= [];
  for (const s of strikes(w)) {
    const { slot, lastDash = 0 } = s.m;
    if (o.hits[slot] === lastDash || strikeGap(s, o) > size) continue;
    o.hits[slot] = lastDash;
    out.push(s);
  }
  return out;
}
/** Best grass the crew can reach: rewards grow with it. */
const bale = (w) => GRASS[Math.max(1, w.m.beds.open.lastIndexOf(true)) - 1].coins;

export const pests = {
  id: 'pests',
  setup(w) {
    const factor = (GARDEN.hard[w.opts.hard] ?? GARDEN.hard.proper).pests, { x, z } = w.arena.heart;
    w.m.pests = { factor, moleAt: 0, planted: [], bramble: addMover(w, { kind: 'bramble', x, z, yaw: 0, state: 0, hp: 1, max: 1, sneezes: 0, busy: 0, toldAt: 0 }) };
  },
  step(w, dt) {
    moles(w, dt);
    weeds(w, dt);
    bramble(w, dt);
  },
};

// ---- moles: 0 peeking, 1 running with loot, 2 dizzy

function moles(w, dt) {
  const s = w.m.pests, M = GARDEN.mole;
  if (isOpen(w, M.from) && w.t >= s.moleAt) {
    const most = Math.max(1, Math.round((1 + live(w).length / 2) * s.factor));
    s.moleAt = w.t + (kind(w, 'mole').length < most && surface(w) ? M.every / Math.max(0.6, s.factor) : 2);
  }
  for (const o of kind(w, 'mole')) mole(w, o, dt);
}
/** It pops up in the way of the heaviest pack. */
function surface(w) {
  const M = GARDEN.mole, rich = live(w).filter((m) => m.pack.length >= M.needs && !busy(m) && w.t > (m.robbedAt ?? -99) + 12 && !w.arena.stalls.some((q) => near(q, m) < 7)).sort((a, b) => b.pack.length - a.pack.length)[0];
  if (!rich) return false;
  for (let n = 0; n < 18; n++) {
    // Straight ahead if there is room, further to the side in front of a wall.
    const a = rich.yaw + w.rng.range(-1, 1) * (0.7 + n * 0.14), d = w.rng.range(5.5, 8.5), x = rich.x + Math.sin(a) * d, z = rich.z + Math.cos(a) * d;
    if (distAt(w.arena, x, z) < 1) continue;
    addMover(w, { kind: 'mole', x, z, yaw: a + Math.PI, age: 0, loot: [], hole: null });
    emit(w, 'mole', { state: 0, slot: rich.slot, x, z });
    return true;
  }
  return false;
}
function mole(w, o, dt) {
  const M = GARDEN.mole;
  o.age += dt;
  if (o.state === 2) return void (o.age > M.dizzy && dropMover(w, o));
  // Hit it with BOOST, or catch it while it carries your hay.
  const [hit] = boosted(w, o, 1.8);
  if (hit) return caught(w, o, hit.m);
  for (const m of live(w)) {
    if (busy(m)) continue;
    const d = Math.min(near(m, o), near(sawAt(m), o));
    if (o.state === 1 && o.age > 0.6 && d < 1.35) return caught(w, o, m);
    if (o.state === 0 && o.age > 0.45 && d < M.reach && m.pack.length >= M.needs) return rob(w, o, m);
  }
  if (o.state === 0) return void (o.age > M.peek && dropMover(w, o));
  if (walk(w, o, o.hole.x, o.hole.z, M.speed, dt, 7) > 0.8 && o.age < M.runs) return;
  emit(w, 'mole', { state: 3, slot: o.victim, x: o.x, z: o.z });
  dropMover(w, o);
}
function rob(w, o, m) {
  const M = GARDEN.mole;
  o.loot = m.pack.splice(-M.takes);
  tower(m);
  m.stat.lost += o.loot.length;
  m.robbedAt = w.t;
  Object.assign(o, { state: 1, age: 0, by: m.slot, victim: m.slot, hole: { x: o.x, z: o.z } });
  // The way out: far from here, away from the mower, on open ground.
  let best = -1;
  for (let k = 0; k < 20; k++) {
    const a = w.rng.range(0, Math.PI * 2), d = w.rng.range(14, 34), p = { x: o.x + Math.sin(a) * d, z: o.z + Math.cos(a) * d };
    if (distAt(w.arena, p.x, p.z) < 1) continue;
    const score = Math.min(...live(w).map((q) => near(q, p))) + d * 0.4;
    if (score > best) (best = score), (o.hole = p);
  }
  emit(w, 'mole', { state: 1, slot: m.slot, x: o.x, z: o.z });
}
function caught(w, o, m) {
  for (const value of o.loot) if (m.pack.length < packSize(w, m)) m.pack.push(value);
  if (o.loot.length) tower(m);
  o.loot = [];
  earn(w, m, 20 + bale(w));
  m.stat.moles = (m.stat.moles ?? 0) + 1;
  Object.assign(o, { state: 2, age: 0 });
  emit(w, 'mole', { state: 2, slot: m.slot, x: o.x, z: o.z });
}

// ---- weed hearts: state = hit points, the grass around them comes back ring by ring

function weeds(w, dt) {
  const s = w.m.pests, W = GARDEN.weed, crew = live(w).length;
  for (let bed = W.from; bed <= 6; bed++) {
    if (s.planted[bed] === true || !isOpen(w, bed) || w.m.beds.finished[bed] || share(w, bed) < W.at) continue;
    const wanted = Math.max(1, Math.round((1 + Math.floor(crew / 3)) * s.factor));
    s.planted[bed] ??= 0;
    if (kind(w, 'weed').length < W.most && plant(w, bed)) s.planted[bed]++;
    if (s.planted[bed] >= wanted) s.planted[bed] = true;
  }
  for (const o of kind(w, 'weed')) weed(w, o, dt);
}
function plant(w, bed) {
  const { arena, lawn } = w;
  for (let n = 0; n < 30; n++) {
    const i = w.rng.int(0, lawn.N - 1);
    if (arena.bed[i] !== bed || lawn.own[i] !== MOWN || arena.dist[i] < 1.5) continue;
    const p = { x: lawn.x(i), z: lawn.z(i) };
    if (kind(w, 'weed').some((o) => near(o, p) < 8) || live(w).some((m) => near(m, p) < 3)) continue;
    addMover(w, { kind: 'weed', ...p, state: GARDEN.weed.hearts, bed, r: 0, next: w.t + 1.5, wear: 0 });
    emit(w, 'weed', { state: 0, ...p, r: 1 });
    return true;
  }
  return false;
}
function weed(w, o, dt) {
  const W = GARDEN.weed, { lawn, arena } = w;
  if (w.m.beds.finished[o.bed]) return burst(w, o, null);
  if (w.t >= o.next) {
    o.next = w.t + W.every;
    o.r = o.r >= W.radius ? W.step : o.r + W.step;
    const n = Math.ceil(o.r * 2), c = lawn.index(o.x, o.z);
    let grew = 0;
    for (let dj = -n; dj <= n; dj++)
      for (let di = -n; di <= n; di++) {
        const i = c + dj * arena.W + di;
        if (i < 0 || i >= lawn.N || arena.bed[i] !== o.bed || !arena.grass[i]) continue;
        const d = Math.hypot(lawn.x(i) - o.x, lawn.z(i) - o.z);
        if (d < o.r && d >= o.r - W.step) grew += regrow(w, i);
      }
    if (grew) emit(w, 'weed', { state: 1, x: o.x, z: o.z, r: o.r });
  }
  let by = null;
  for (const m of live(w)) if (!busy(m) && Math.min(near(m, o), near(sawAt(m), o)) < 1.3) (o.wear += W.saw * dt), (by = m);
  for (const { m } of boosted(w, o, 1.7)) (o.wear += 1), (by = m);
  for (const r of ropes(w)) if (ropeGap(r, o.x, o.z) < 0.8) (o.wear += W.rope * dt), (by ??= r.a);
  if (o.wear < 1) return;
  const hits = Math.floor(o.wear);
  o.wear -= hits;
  o.state = Math.max(0, o.state - hits);
  if (o.state) return emit(w, 'weed', { state: 2, x: o.x, z: o.z, r: o.r });
  burst(w, o, by);
}
/** It pops and takes the grass around it along. */
function burst(w, o, by) {
  const r = Math.max(o.r, 2.5) + 0.6;
  emit(w, 'weed', { state: 3, x: o.x, z: o.z, r });
  dropMover(w, o);
  if (!by) return;
  pop(w, o.x, o.z, (i) => w.arena.bed[i] === o.bed && Math.hypot(w.lawn.x(i) - o.x, w.lawn.z(i) - o.z) < r);
  earn(w, by, bale(w) * 2);
  by.stat.weeds = (by.stat.weeds ?? 0) + 1;
}

// ---- Old Bramble: 0 asleep, 1 angry, 2 sneezing

export const popped = (w) => w.m.pests.bramble.hp <= 0;
/** Hit points in percent, -1 while he sleeps. */
export const brambleLeft = (w) => (w.m.pests.bramble.state === 0 ? -1 : Math.max(0, Math.ceil((w.m.pests.bramble.hp / w.m.pests.bramble.max) * 20) * 5));

function wake(w, o) {
  const B = GARDEN.bramble, hard = (GARDEN.hard[w.opts.hard] ?? GARDEN.hard.proper).hits;
  o.max = o.hp = Math.round((B.hp + B.perMower * live(w).length) * hard);
  o.state = 1;
  if (!isOpen(w, 7)) openBed(w, 7); // woken early: the extra seconds count all the same
  emit(w, 'bramble', { state: 0, x: o.x, z: o.z, hp: 100 });
}
function bramble(w, dt) {
  const o = w.m.pests.bramble, B = GARDEN.bramble;
  if (o.hp <= 0) return;
  if (o.state === 0 && isOpen(w, 7)) wake(w, o);
  if (o.state === 2 && (o.busy -= dt) <= 0) o.state = 1;
  let hurt = 0;
  const hits = boosted(w, o, B.body + 0.7), hot = new Set(hits.map((s) => s.m));
  if (hits.length && o.state === 0 && isOpen(w, 6)) wake(w, o);
  if (o.state) for (const { m } of hits) hurt += B.boost * (m.frenzy > 0 ? 2 : 1);
  for (const { m, thrown } of hits) if (thrown) m.stat.bramble = (m.stat.bramble ?? 0) + 1;
  for (const m of live(w)) {
    if (busy(m) || m.throwing > 0) continue;
    // He is a giant bumper: whoever touches him bounces off.
    const d = near(m, o), hit = hot.has(m);
    if (!hit && Math.min(d - 0.7, near(sawAt(m), o)) > B.body) continue;
    if (o.state && !hit) hurt += B.touch * (m.frenzy > 0 ? 2 : 1);
    const l = d || 1;
    toss(w, m, hit ? 0.5 : 0.35, hit ? 0.8 : 0.35, { x: ((m.x - o.x) / l) * (hit ? 13 : 9), z: ((m.z - o.z) / l) * (hit ? 13 : 9) });
    m.stat.bramble = (m.stat.bramble ?? 0) + 1;
  }
  if (o.state === 0) return;
  for (const r of ropes(w)) if (ropeGap(r, o.x, o.z) < B.body) hurt += B.rope * dt;
  if (!hurt) return;
  o.hp -= hurt;
  if (hurt >= 1 || w.t >= o.toldAt) (o.toldAt = w.t + 0.5), emit(w, 'bramble', { state: 1, x: o.x, z: o.z, hp: Math.max(0, Math.round((o.hp / o.max) * 100)) });
  if (o.hp <= 0) {
    emit(w, 'bramble', { state: 3, x: o.x, z: o.z, hp: 0 });
    dropMover(w, o);
    pop(w, o.x, o.z, (i) => w.arena.bed[i] === 7);
  } else if (o.hp < o.max * (B.sneezeAt[o.sneezes] ?? 0)) sneeze(w, o);
}
function sneeze(w, o) {
  const B = GARDEN.bramble;
  o.sneezes++;
  o.state = 2;
  o.busy = 1.2;
  emit(w, 'bramble', { state: 2, x: o.x, z: o.z, hp: Math.round((o.hp / o.max) * 100) });
  for (const m of live(w)) {
    const d = near(m, o) || 1;
    if (d > 15 || flying(m)) continue;
    toss(w, m, 0.8, 1.5, { x: ((m.x - o.x) / d) * B.push, z: ((m.z - o.z) / d) * B.push });
  }
  const { lawn, arena } = w;
  for (let i = 0; i < lawn.N; i++) if (arena.grass[i] && lawn.own[i] === MOWN && Math.hypot(lawn.x(i) - o.x, lawn.z(i) - o.z) < B.sneeze) regrow(w, i);
}
/** After a checkpoint. A world made from one starts without movers, so Old Bramble has to be planted again. */
export function restorePests(w, { planted, bramble: b }) {
  const s = w.m.pests, o = s.bramble;
  s.planted = planted ?? [];
  if (b) Object.assign(o, { hp: b[0], max: b[1], sneezes: b[2], state: b[0] > 0 ? 1 : 0 });
  if (o.hp <= 0) dropMover(w, o);
  else if (!w.movers.includes(o)) w.movers.push(o);
}
