// Moves a group of ants like an army.
//
// 1. Column: the group lines up behind an invisible leader and walks along one
//    shared path, like an ant trail. Everyone keeps the pace of the slowest ant,
//    and the leader waits when others fall behind.
// 2. Line: near the end the column opens into straight rows, fighters in front
//    and spitters behind, and everyone arrives together.
//
// A troop is stored in state.marches, and its ants carry the same number in `troop`.
// Orders: 'move' walks past enemies, 'march' fights on the way, 'fight' walks to a target.
import { sin, cos, atan2, hypot } from './exact.js';
import { clearLine, pushOut, info, speeds, walkTo, give, alive } from './rules.js';
import { findWay, isFence } from './fence.js';
import { flies } from './fly.js';
import { SIZE } from './field.js';

const GAP = 1.62; // space between neighbours, a little more than two ants need
const RANK = { guardian: 0, soldier: 1, beetle: 2, spitter: 3, worker: 4, wasp: 5 };
const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
const far = (a, b) => hypot(a.x - b.x, a.z - b.z);
const top = (u) => speeds[u.kind] * (u.buff ? 1.35 : 1);
const gapFor = (units) => Math.max(GAP, ...units.map((u) => u.r * 2.42));

function measure(path) {
  const at = [0];
  for (let i = 1; i < path.length; i++) at.push(at[i - 1] + far(path[i - 1], path[i]));
  return at;
}
// The point `s` steps along the path. Before the start it continues straight back.
function along({ path, at }, s) {
  let i = 1;
  while (i < path.length - 1 && at[i] < s) i++;
  const a = path[i - 1],
    b = path[i],
    k = (Math.min(s, at.at(-1)) - at[i - 1]) / (at[i] - at[i - 1] || 1);
  return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k };
}
function heading(m, s) {
  const a = along(m, s - 1.3),
    b = along(m, Math.min(s + 1.3, m.at.at(-1)));
  const n = far(a, b);
  return n > 0.01 ? { x: (b.x - a.x) / n, z: (b.z - a.z) / n } : m.face;
}
const beside = (d) => ({ x: d.z, z: -d.x });
const chunks = (list, size) =>
  Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, i * size + size));

// Straight rows around the destination, skipping places covered by trees or buildings.
function lineUp(units, dest, face, blocks) {
  const side = beside(face),
    gap = gapFor(units),
    wide = units.length < 4 ? units.length : Math.ceil(Math.sqrt(units.length * 1.9)),
    rows = chunks(units, wide),
    taken = [];
  // Only what stands close can be in the way.
  const reach = ((wide + rows.length) * gap) / 2 + 11;
  blocks = blocks.filter((b) => far(b, dest) < b.r + reach);
  const open = (p, r) =>
    p.x > 1 && p.z > 1 && p.x < SIZE - 1 && p.z < SIZE - 1 &&
    !blocks.some((b) => far(p, b) < b.r + r + 0.12) &&
    !taken.some((t) => far(p, t) < gap * 0.86) &&
    clearLine(dest, p, 0.45, blocks);
  rows.forEach((row, i) => {
    row.sort((a, b) => (a.side ?? 0) - (b.side ?? 0));
    row.forEach((u, j) => {
      const over = (j - (row.length - 1) / 2) * gap,
        ahead = ((rows.length - 1) / 2 - i) * gap;
      const want = {
        x: dest.x + side.x * over + face.x * ahead,
        z: dest.z + side.z * over + face.z * ahead,
      };
      let spot = open(want, u.r) && want;
      for (let k = 1; !spot && k < 160; k++) {
        const r = 0.62 * Math.sqrt(k),
          p = { x: want.x + r * cos(k * 2.4), z: want.z + r * sin(k * 2.4) };
        if (open(p, u.r)) spot = p;
      }
      u.spot = spot || pushOut({ ...want }, u.r, blocks);
      taken.push(u.spot);
    });
  });
}

export function orderTroop(state, units, point, order, world, target) {
  if (!units.length) return;
  // Wasps fly straight there. Together with ants they stay beside the army.
  const air = units.filter((u) => flies(u.kind)),
    ground = units.filter((u) => !flies(u.kind));
  if (air.length && ground.length) {
    const pair = state.nextId++,
      form = (list) => {
        const n = state.marches?.length ?? 0;
        orderTroop(state, list, point, order, world, target);
        const m = state.marches?.length > n ? state.marches.at(-1) : undefined;
        if (m) ((m.pair = pair), (m.slow = Math.min(...ground.map(top))));
        return m;
      },
      a = form(ground),
      b = form(air);
    if (a && b) b.ratio = (b.at.at(-1) - b.s) / (a.at.at(-1) - a.s || 1);
    return;
  }
  const team = units[0].team,
    blocks = air.length ? [] : world.solid[team];
  const dest = pushOut({ x: clamp(point.x, 1, SIZE - 1), z: clamp(point.z, 1, SIZE - 1) }, 0.75, blocks);
  if (units.length === 1) {
    if (order === 'fight') give(units[0], 'fight', target);
    else give(units[0], order, undefined, dest);
    return;
  }
  const middle = units.reduce(
    (c, u) => ({ x: c.x + u.x / units.length, z: c.z + u.z / units.length }),
    { x: 0, z: 0 },
  );
  let start = pushOut(middle, 0.75, blocks);
  // Prefer a wide path, unless going between the trees is clearly shorter.
  // A way longer than `most` is not wanted, so the search for it may stop.
  const route = (width, squeeze, most) => {
    const p = [{ ...start }, ...(air.length ? [{ ...dest }] : findWay(start, dest, width, world, team, undefined, squeeze, most).path)].filter(
      (q, i, all) => i === 0 || far(q, all[i - 1]) > 0.05,
    );
    return { p, long: measure(p).at(-1) + (far(p.at(-1), dest) > 2 ? 500 : 0) };
  };
  let tight = route(0.8);
  // The middle of the group can be a corner between buildings with no way out for a
  // column. Then start from the ants that have a short way.
  if (tight.long > far(start, dest) * 1.5 + 6) {
    const old = start;
    let best = start;
    for (const u of [...units].sort((a, b) => far(a, dest) - far(b, dest)).slice(0, 4)) {
      start = pushOut({ x: u.x, z: u.z }, 0.75, blocks);
      const other = route(0.8);
      if (other.long + far(old, start) < tight.long) ((tight = other), (best = start));
    }
    start = best;
    // Locked in between buildings: out through a narrow gap, one after the other.
    if (tight.long >= 500) {
      const out = route(0.8, true);
      if (out.long < 500) tight = out;
    }
  }
  const { p: path } = [1.7, 1.2].map((width) => route(width, false, tight.long * 1.25 + 5)).find((r) => r.long <= tight.long * 1.12) ?? tight;
  if (path.length < 2) path.push({ x: start.x + 0.1, z: start.z - 0.1 });
  const at = measure(path),
    length = at.at(-1);
  const m = {
    id: state.nextId++,
    team,
    order,
    target: target?.id,
    x: dest.x,
    z: dest.z,
    path,
    at,
    s: 0,
    phase: 'column',
    air: air.length > 0,
    hold: 0,
    face: { x: 0, z: 1 },
  };
  const n = far(path[0], path[1]) || 1;
  m.face = { x: (path[1].x - path[0].x) / n, z: (path[1].z - path[0].z) / n };
  const side = beside(m.face),
    ahead = (u) => (u.x - middle.x) * m.face.x + (u.z - middle.z) * m.face.z,
    over = (u) => (u.x - middle.x) * side.x + (u.z - middle.z) * side.z;
  const list = [...units].sort((a, b) => RANK[a.kind] - RANK[b.kind] || ahead(b) - ahead(a));
  for (const u of list) (give(u, order, target), (u.troop = m.id));

  const count = list.length,
    files = count < 4 ? 1 : count < 13 ? 2 : count < 31 ? 3 : 4,
    gap = gapFor(list);
  let back = 0;
  for (const row of chunks(list, files)) {
    row.sort((a, b) => over(a) - over(b));
    row.forEach((u, j) => ((u.side = (j - (row.length - 1) / 2) * gap), (u.back = back)));
    back += Math.max(GAP, ...row.map((u) => u.r * 2.5));
  }
  m.length = back;
  // Start with the middle of the column where the ants already are.
  m.s = Math.min(length, back / 2);
  m.open = Math.min(length, Math.max(2.5, back * 0.4));
  const end = heading(m, length);
  m.endFace = end;
  lineUp(list, dest, end, blocks);
  if (length < back * 0.6 + 4) m.phase = 'line';
  (state.marches ??= []).push(m);
}

// Runs once per step, before the ants move.
export function marchTroops(state, world, dt) {
  world.marches = new Map();
  if (!state.marches?.length) return;
  for (const m of [...state.marches]) {
    const units = world.armies[m.team].filter((u) => u.troop === m.id && u.hp > 0);
    if (!units.length) {
      m.done = true;
      continue;
    }
    if (m.order === 'march' && fighting(state, world, m, units)) continue;
    if (m.order === 'fight') {
      const foe = world.all.get(m.target);
      if (!alive(foe)) {
        m.order = 'march';
        for (const u of units) ((u.order = 'march'), (u.target = undefined));
      }
      else if (units.some((u) => far(u, foe) < foe.r + 9.5)) {
        for (const u of units) give(u, 'fight', foe);
        m.done = true;
        continue;
      }
    }
    if (m.phase === 'column') column(m, units, m.air ? [] : world.solid[m.team], dt, partner(state, m));
    if (m.phase === 'line') line(state, m, units);
  }
  state.marches = state.marches.filter((m) => !m.done);
  for (const m of state.marches) world.marches.set(m.id, m);
}

// Attack orders: when the first ants meet an enemy or a fence, the rest hurry to help.
function fighting(state, world, m, units) {
  const at = (u) => u.foe ?? u.target ?? u.breach,
    busy = units.find((u) => alive(world.all.get(at(u))));
  if (busy) {
    ((m.foe = at(busy)), (m.quiet = 0));
    return true;
  }
  if (m.foe === undefined) return false;
  m.quiet += 1;
  if (m.quiet < 8) return true;
  // The way is clear again: line up and carry on.
  m.done = true;
  const n = state.marches.length;
  orderTroop(state, units, m, m.order, world);
  if (state.marches.length > n) ((state.marches.at(-1).slow = m.slow), (state.marches.at(-1).pair = m.pair), (state.marches.at(-1).ratio = m.ratio));
  return true;
}

// The ants that these wasps fly with, while they are still on the way.
const partner = (state, m) =>
  m.air && m.pair !== undefined ? state.marches.find((a) => a !== m && a.pair === m.pair && !a.air && !a.done && a.phase === 'column') : undefined;

function column(m, units, blocks, dt, ants) {
  const pace = Math.min(m.slow ?? 99, ...units.map(top)) * 0.95;
  let lag = 0;
  for (const u of units) lag += far(u, u.mark ?? u);
  lag /= units.length;
  let go = clamp(1.35 - lag / 1.5, 0, 1);
  // One ant stuck behind a tree must not stop the whole army.
  m.hold = go < 0.3 ? m.hold + dt : Math.max(0, m.hold - dt);
  if (m.hold > 2) go = 0.7;
  m.moving = go > 0.05;
  const length = m.at.at(-1);
  // Wasps have a shorter way, so they go as far as the ants have got.
  m.s += ants && m.ratio ? clamp(length - (ants.at.at(-1) - ants.s) * m.ratio - m.s, 0, pace * 1.4 * dt) : pace * go * dt;
  if (m.s >= length - m.open) {
    m.phase = 'line';
    return;
  }
  for (const u of units) {
    const s = m.s - u.back,
      p = along(m, s),
      d = heading(m, s),
      side = beside(d);
    u.mark = pushOut({ x: p.x + side.x * u.side, z: p.z + side.z * u.side }, u.r, blocks);
    u.turn = atan2(d.x, d.z);
    u.pace = 1.2;
  }
}

function line(state, m, units) {
  m.until ??= state.time + 14;
  m.moving = false;
  let slowest = 0;
  for (const u of units) ((u.mark = u.spot), (slowest = Math.max(slowest, far(u, u.spot) / top(u))));
  const turn = atan2(m.endFace.x, m.endFace.z);
  if (slowest < 0.06 || state.time > m.until) {
    for (const u of units) {
      // Whoever is still far away finishes the way alone.
      if (far(u, u.spot) > 2.5) give(u, m.order === 'fight' ? 'march' : m.order, undefined, u.spot);
      else (give(u), (u.angle = turn));
    }
    m.done = true;
    return;
  }
  for (const u of units) {
    u.turn = turn;
    u.pace = clamp(far(u, u.spot) / top(u) / slowest, 0.4, 1);
  }
}

// Moves one ant to its place in the troop.
export function followTroop(state, world, u, m, dt) {
  const foe = m.foe !== undefined && world.all.get(m.foe);
  if (alive(foe)) {
    if (isFence(foe.kind)) ((u.breach = foe.id), (u.breachEnd = state.time + 6), (u.look = state.time + 0.3));
    walkTo(state, world, u, foe, foe.r + u.r + (info(u.kind).range ?? 0.6), dt);
    return;
  }
  const to = u.mark ?? u.spot,
    d = far(u, to);
  if (d > 1.3 && !m.air && !clearLine(u, to, u.r, world.solid[u.team])) {
    walkTo(state, world, u, to, 0.3, dt);
    return;
  }
  u.path = u.goal = undefined;
  const step = Math.min(d, top(u) * (u.pace ?? 1) * dt);
  if (d > 0.001) ((u.x += ((to.x - u.x) * step) / d), (u.z += ((to.z - u.z) * step) / d));
  u.angle = d > 0.9 ? atan2(to.x - u.x, to.z - u.z) : (u.turn ?? u.angle);
  u.action = m.moving || d > 0.08 ? 'walk' : 'idle';
}

// New ants gather at the rally flag in rows of five.
export function rallySpot(world, team, flag, from, r) {
  const n = far(flag, from) || 1,
    face = { x: (flag.x - from.x) / n, z: (flag.z - from.z) / n },
    side = beside(face);
  for (let k = 0; k < 60; k++) {
    const i = [0, -1, 1, -2, 2][k % 5] * GAP,
      j = Math.floor(k / 5) * GAP;
    const p = { x: flag.x + side.x * i - face.x * j, z: flag.z + side.z * i - face.z * j };
    if (
      p.x > 1 && p.z > 1 && p.x < SIZE - 1 && p.z < SIZE - 1 &&
      !world.solid[team].some((b) => far(b, p) < b.r + r + 0.1) &&
      !world.armies[team].some((u) => u.r < 1.3 && far(u.dest ?? u.spot ?? u, p) < 1.2)
    )
      return p;
  }
  return { x: flag.x, z: flag.z };
}
