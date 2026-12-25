// The fence: a row of short sections that keeps other colonies out, with a gate
// that only opens for your own ants.
//
// 1. A line drawn on the ground is cut into sections. Trees, rocks, ponds and
//    buildings on the line count as part of the fence, so no section is needed there.
// 2. The game suggests a line around your colony. It picks the cheapest one that
//    closes the way from the forest, from one edge of the map to the other.
// 3. An enemy that finds a fence in its way walks around it if that is not far.
//    Otherwise it attacks the section in front of it.
// 4. A fence has three levels, one for every age. All sections grow together.
// 5. The rivals build, repair and upgrade a fence too. See rivalFence.
//
// Every section is a building of the kind 'fence' or 'gate'. `fence` in state.sides
// remembers where the sections of a colony were placed, so broken ones can be rebuilt
// with one tap.
import {
  _e as upgrades, findPath, necksOf, clearLine, info, give, alive, finished, isUnit, spawn, pay, refund, buildingStats, tell,
} from './rules.js';
import { sin, cos, atan2, hypot } from './exact.js';
import { flies, canHit } from './fly.js';
import { SIZE, WILD, useField, placeFor, placeBack, angleFor, homeOf, friends } from './field.js';

const LENGTH = 3; // the longest a section can be
const HALF = 1.1; // half the thickness, the same as `r` of the fence in rules.js
const DETOUR = 12; // how much further an enemy walks to go around instead of breaking in
const WORKERS = 4; // the most workers that build a fence together

const far = (a, b) => hypot(a.x - b.x, a.z - b.z);
const square = (a, b) => far(a, b) * far(a, b);
const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
const measure = (path) => path.reduce((sum, p, i) => sum + (i ? far(path[i - 1], p) : 0), 0);
export function isFence(kind) {
  return kind === 'fence' || kind === 'gate';
}
export const sections = (state, team = 0) =>
  state.entities.filter((e) => e.team === team && isFence(e.kind) && e.hp > 0);

/* ---- Placing sections ---- */

// Everything on the ground that can stand in for a piece of fence.
const covers = (state) => [
  ...state.obstacles,
  ...state.entities.filter((e) => alive(e) && !isUnit(e.kind) && e.kind !== 'lodge'),
];
const inside = (p, circles, more = 0) => circles.some((c) => far(p, c) < c.r + more);

// Cuts a line through the given points into sections. Returns [{ x, z, angle, gate }].
export function fenceLine(state, points, team = 0) {
  const line = points.map((p) => ({ x: clamp(p.x, 0, SIZE), z: clamp(p.z, 0, SIZE) })),
    nest = state.entities.find((e) => e.kind === 'nest' && e.team === team) ?? line[0],
    walls = covers(state),
    total = measure(line),
    made = [];
  const at = (s) => {
    for (let i = 1; i < line.length; i++) {
      const long = far(line[i - 1], line[i]);
      if (s <= long || i === line.length - 1) {
        const k = long ? clamp(s / long, 0, 1) : 0;
        return {
          x: line[i - 1].x + (line[i].x - line[i - 1].x) * k,
          z: line[i - 1].z + (line[i].z - line[i - 1].z) * k,
        };
      }
      s -= long;
    }
    return line[0];
  };
  const fill = (from, to, open) => {
    const long = to - from;
    if (long < 0.95 && !open) return;
    const n = Math.max(1, Math.ceil(long / LENGTH - 0.05)),
      size = long / n;
    for (let i = 0; i < n; i++) {
      const s = from + (i + 0.5) * size,
        a = at(Math.max(0, s - 0.8)),
        b = at(Math.min(total, s + 0.8)),
        p = at(s),
        angle = atan2(a.z - b.z, b.x - a.x),
        // The thorns point away from the nest.
        out = sin(angle) * (p.x - nest.x) + cos(angle) * (p.z - nest.z);
      made.push({
        x: +p.x.toFixed(2),
        z: +p.z.toFixed(2),
        angle: +(out < 0 ? angle + Math.PI : angle).toFixed(3),
        end: i === 0 || i === n - 1,
      });
    }
  };
  let from;
  for (let s = 0; s <= total + 0.05; s += 0.1) {
    const free = !inside(at(s), walls);
    if (free) from ??= s;
    else if (from !== undefined) (fill(from, s, from === 0 && made.length === 0 && s > 0.6), (from = undefined));
  }
  if (from !== undefined) fill(from, total, true);
  return made.filter((p) => !whyNotSection(state, p, team));
}

export function whyNotSection(state, p, team = 0) {
  if (!(p.x >= 0 && p.z >= 0 && p.x <= SIZE && p.z <= SIZE)) return 'Outside the battlefield';
  if (state.entities.some((e) => e.kind === 'nest' && !friends(state, e.team, team) && far(p, e) < 22)) return 'Too close to the enemy';
  for (const e of state.entities) {
    if (!alive(e) || e.kind === 'lodge') continue;
    if (isUnit(e.kind)) {
      if (!friends(state, e.team, team) && far(p, e) < HALF + e.r) return 'Enemy in the way';
    } else if (far(p, e) < (isFence(e.kind) ? 1.25 : e.r + 0.3)) return 'Leave more space between buildings and resources';
  }
}

// Puts a gate in the middle of a line, or as close as possible to `near`.
function addGate(list, near) {
  if (!list.length) return list;
  const middle = near ?? list[list.length >> 1],
    // A section with fence on both sides gives the widest opening.
    score = (p) => far(p, middle) + (p.end ? 5 : 0),
    gate = list.reduce((best, p) => (score(p) < score(best) ? p : best));
  gate.gate = true;
  return list;
}
const clean = (list) => list.map(({ x, z, angle, gate, level }) => ({ x, z, angle, gate: !!gate, level: level ?? 1 }));

// A line drawn by a person. Longer lines get a gate, so nobody is locked in.
export function drawnFence(state, from, to, team = 0) {
  useField(state);
  const near = sections(state, team).filter((e) => far(e, from) < 2.4)[0],
    end = sections(state, team).filter((e) => far(e, to) < 2.4)[0],
    list = fenceLine(state, [near ?? from, end ?? to], team);
  return clean(list.length > 4 ? addGate(list) : list);
}

// The line the game offers: from the left edge of the map to the bottom edge, around
// the colony, using trees, rocks and ponds as much as possible. For another colony the
// map is turned until that colony is in the bottom left corner too.
export function suggestedFence(state, team = 0) {
  useField(state);
  if (team) {
    const back = (e) => ({ ...e, ...placeBack(state, team, e) });
    const view = {
      ...state,
      obstacles: state.obstacles.map(back),
      entities: state.entities.map((e) => ({ ...back(e), team: e.team === WILD ? WILD : e.team === team ? 0 : 1 })),
    };
    return suggestedFence(view).map((p) => {
      const { x, z } = placeFor(state, team, p);
      return { ...p, x: +x.toFixed(2), z: +z.toFixed(2), angle: +angleFor(state, team, p.angle).toFixed(3) };
    });
  }
  const nest = state.entities.find((e) => e.kind === 'nest' && e.team === 0);
  if (!nest) return [];
  const corner = { x: 0, z: SIZE },
    LAST = 2 * SIZE,
    WIDE = LAST + 1,
    solid = state.obstacles,
    others = state.entities.filter((e) => alive(e) && !isUnit(e.kind) && !isFence(e.kind) && e.kind !== 'lodge');
  // Ground the line must go around, with room to walk along the inside.
  const keep = others.map((e) => ({
    x: e.x,
    z: e.z,
    r: e === nest ? 17 : e.team === 0 ? e.r + 4.5 : e.kind === 'relic' ? 9 : far(e, nest) < 21 ? e.r + 3 : e.r + 1.6,
  }));
  // A picture of the map in half steps: 1 is a tree, rock or pond, 2 must stay free.
  const map = new Uint8Array(WIDE * WIDE);
  const paint = (c, value) => {
    for (let z = Math.max(0, Math.ceil((c.z - c.r) * 2)); z <= Math.min(LAST, (c.z + c.r) * 2); z++)
      for (let x = Math.max(0, Math.ceil((c.x - c.r) * 2)); x <= Math.min(LAST, (c.x + c.r) * 2); x++)
        if (far(c, { x: x / 2, z: z / 2 }) < c.r) map[z * WIDE + x] = value;
  };
  for (const c of keep) paint(c, 2);
  for (const c of solid) paint(c, 1);
  const ground = (x, z) => map[Math.round(z * 2) * WIDE + Math.round(x * 2)];
  const nodes = [];
  for (const o of solid) {
    const d = far(o, nest);
    if (d > 15 && d < 40 && !inside(o, keep, -o.r)) nodes.push({ x: o.x, z: o.z });
  }
  for (let r = 18; r <= 30; r += 4)
    for (let i = 0; i < 32; i++) {
      const p = { x: nest.x + r * sin(i / 5.093), z: nest.z + r * cos(i / 5.093), bend: 1.4 };
      if (p.x > 2 && p.z > 2 && p.x < SIZE - 2 && p.z < SIZE - 2 && !ground(p.x, p.z)) nodes.push(p);
    }
  for (let i = 0; i <= 26; i++) {
    const left = { x: 0, z: nest.z - 6 - i * 1.5, start: true },
      bottom = { x: nest.x + 6 + i * 1.5, z: SIZE, end: true };
    nodes.push(left, bottom);
  }
  const side = (a, b, p) => (b.x - a.x) * (p.z - a.z) - (b.z - a.z) * (p.x - a.x);
  // The line may not pass between the nest and the corner. A tree can stand exactly
  // there, so a point on that line belongs to one side of it.
  const crosses = (a, b) =>
    side(nest, corner, a) < 0 !== side(nest, corner, b) < 0 && side(a, b, nest) * side(a, b, corner) < 0;
  const cost = (a, b, limit) => {
    const long = far(a, b);
    let sum = b.bend ?? 0.4;
    if (long > 34 || sum >= limit || crosses(a, b)) return Infinity;
    for (let s = 0.25; s < long; s += 0.5) {
      const x = a.x + ((b.x - a.x) * s) / long,
        z = a.z + ((b.z - a.z) * s) / long,
        kind = ground(x, z);
      if (kind === 1) continue;
      if (kind === 2) return Infinity;
      sum += 0.5 + Math.max(0, hypot(x - nest.x, z - nest.z) - 24) * 0.02;
      if (sum >= limit) return Infinity;
    }
    return sum;
  };
  const best = nodes.map((n) => (n.start ? 0 : Infinity)),
    from = [],
    done = new Set();
  for (;;) {
    let i = -1;
    for (let k = 0; k < nodes.length; k++) if (!done.has(k) && best[k] < (best[i] ?? Infinity)) i = k;
    if (i < 0) return [];
    if (nodes[i].end) {
      const path = [];
      for (let k = i; k !== undefined; k = from[k]) path.unshift(nodes[k]);
      const list = fenceLine(state, path);
      // The gate goes where the shortest way to the enemy crosses the line.
      const out = findPath(nest, { x: SIZE / 2, z: SIZE / 2 }, 1.2, others.filter((e) => e !== nest).concat(solid));
      let near,
        close = Infinity;
      for (const p of list)
        for (let k = 0; k < out.length; k++) {
          const a = k ? out[k - 1] : nest,
            b = out[k],
            t = clamp(((p.x - a.x) * (b.x - a.x) + (p.z - a.z) * (b.z - a.z)) / (square(a, b) || 1), 0, 1),
            d = far(p, { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t });
          if (d < close) ((close = d), (near = p));
        }
      return clean(addGate(list, near));
    }
    done.add(i);
    for (let k = 0; k < nodes.length; k++) {
      if (done.has(k) || nodes[k].start) continue;
      const c = best[i] + cost(nodes[i], nodes[k], best[k] - best[i]);
      if (c < best[k]) ((best[k] = c), (from[k] = i));
    }
  }
}

/* ---- Levels and prices ---- */

const placed = (state, team) => state.sides[team].fence ?? [];
const kindOf = (p) => p.kind ?? (p.gate ? 'gate' : 'fence');

// Sections that were built before and are gone now.
export function brokenFence(state, team = 0) {
  const now = sections(state, team);
  return clean(placed(state, team).filter((p) => !now.some((e) => same(e, p)) && !whyNotSection(state, p, team)));
}

// What the sections cost, with everything that was spent on their level.
export function fencePrice(list) {
  const sum = { leaf: 0, amber: 0 };
  for (const p of list)
    for (const { cost } of [info(kindOf(p)), ...upgrades[kindOf(p)].slice(0, (p.level ?? 1) - 1)])
      for (const what in sum) sum[what] += cost[what] ?? 0;
  return sum;
}
// Leaves for every point of health.
export const repairPrice = (e) => fencePrice([e]).leaf / e.maxHp;

// The next level of the whole fence. Sections that are behind catch up first.
export function nextLevel(state, team = 0) {
  const all = sections(state, team).filter(finished),
    list = all.filter((e) => !e.improvement);
  if (!all.length) return;
  const level = Math.min(...all.map((e) => e.level ?? 1));
  if (level > 2) return;
  const now = list.filter((e) => (e.level ?? 1) === level),
    cost = { leaf: 0, amber: 0 };
  for (const e of now) for (const what in cost) cost[what] += upgrades[e.kind][level - 1].cost[what] ?? 0;
  return { level: level + 1, age: level + 1, time: upgrades.fence[level - 1].time, cost, list: now, busy: all.find((e) => e.improvement) };
}
export function upgradeFence(state, team = 0) {
  const next = nextLevel(state, team);
  if (!next) return sections(state, team).some(finished) ? 'Maximum level reached' : 'Finish construction first';
  if (next.busy) return 'Upgrade already in progress';
  const poor = pay(state, next.cost, team, next.age);
  if (poor) return poor;
  for (const e of next.list) e.improvement = { left: next.time, total: next.time };
}
export function stopUpgrade(state, team = 0) {
  const list = sections(state, team).filter((e) => e.improvement);
  if (!list.length) return 'No upgrade in progress';
  for (const e of list) {
    refund(state, upgrades[e.kind][(e.level ?? 1) - 1].cost, e.improvement.left / e.improvement.total, team);
    e.improvement = undefined;
  }
}
// Called when a section has grown. True for the last one of the group.
export function levelUp(state, e) {
  remember(state, [e], e.team);
  return !sections(state, e.team).some((s) => s.improvement);
}

/* ---- Orders ---- */

// Shares the sections between the chosen workers and the closest others.
function sendWorkers(state, ids, sites, team = 0) {
  const all = state.entities.filter((e) => e.team === team && e.kind === 'worker' && alive(e)),
    chosen = all.filter((w) => ids?.includes(w.id)),
    want = Math.max(chosen.length, Math.min(WORKERS, Math.ceil(sites.length / 4))),
    near = (w) => Math.min(...sites.map((s) => far(w, s)));
  const crew = [
    ...chosen,
    ...all.filter((w) => !chosen.includes(w) && w.order !== 'build').sort((a, b) => near(a) - near(b)),
  ].slice(0, want);
  if (!crew.length) return 'Train workers at your nest';
  const size = Math.ceil(sites.length / crew.length);
  for (let i = 0; i < sites.length && crew.length; i += size) {
    const part = sites.slice(i, i + size),
      w = crew.reduce((a, b) => (far(b, part[0]) < far(a, part[0]) ? b : a));
    crew.splice(crew.indexOf(w), 1);
    give(w, 'build', part[0]);
    if (part.length > 1) w.pendingBuild = part.slice(1).map((s) => s.id);
  }
}

function place(state, list, team = 0) {
  return list.map((p) => {
    const e = spawn(state, team, p.gate ? 'gate' : 'fence', p);
    ((e.level = p.level ?? 1), (e.maxHp = buildingStats(e.kind, e.level).hp));
    ((e.progress = 0), (e.hp = e.maxHp * 0.1), (e.angle = p.angle));
    return e;
  });
}
const same = (a, b) => far(a, b) < 0.5;
const store = (state, team, list) => (state.sides[team].fence = list);
function remember(state, list, team = 0) {
  const now = list.map((p) => ({ ...p, gate: kindOf(p) === 'gate' }));
  store(state, team, [...placed(state, team).filter((p) => !list.some((q) => same(p, q))), ...clean(now)]);
}
const forget = (state, e) => store(state, e.team, placed(state, e.team).filter((p) => !same(p, e)));

export function buildFence(state, ids, list, team = 0) {
  const good = list.filter((p) => !whyNotSection(state, p, team));
  if (!good.length) return 'Draw a line on free ground';
  const poor = pay(state, fencePrice(good), team);
  if (poor) return poor;
  remember(state, good, team);
  return sendWorkers(state, ids, place(state, good, team), team);
}

// Rebuilds what is gone and repairs what is damaged. Rebuilding is paid at once,
// repairs little by little while the workers do them.
export function mendFence(state, ids, team = 0) {
  const lost = brokenFence(state, team),
    hurt = sections(state, team).filter((e) => e.hp < e.maxHp);
  if (!lost.length && !hurt.length) return 'The fence is in good shape';
  const poor = pay(state, lost.length ? fencePrice(lost) : { leaf: 1 }, team);
  if (poor) return poor;
  return sendWorkers(state, ids, [...hurt, ...place(state, lost, team)], team);
}
// What a full repair costs: { leaf, amber }.
export function mendPrice(state, team = 0) {
  const price = fencePrice(brokenFence(state, team));
  for (const e of sections(state, team)) if (finished(e)) price.leaf += (e.maxHp - e.hp) * repairPrice(e);
  return { leaf: Math.ceil(price.leaf), amber: price.amber };
}

export function toggleGate(state, e) {
  if (!isFence(e.kind)) return 'Select your fence first';
  if (!finished(e)) return 'Finish construction first';
  if (e.improvement) return 'Upgrade already in progress';
  const kind = e.kind === 'gate' ? 'fence' : 'gate';
  const poor = kind === 'gate' && pay(state, gatePrice(e), e.team);
  if (poor) return poor;
  const part = e.hp / e.maxHp;
  ((e.kind = kind), (e.maxHp = buildingStats(kind, e.level).hp), (e.hp = e.maxHp * part));
  remember(state, [e], e.team);
}
// The difference between a gate and a plain section of the same level.
export function gatePrice({ level }) {
  const gate = fencePrice([{ kind: 'gate', level }]),
    fence = fencePrice([{ kind: 'fence', level }]);
  return { leaf: gate.leaf - fence.leaf, amber: gate.amber - fence.amber };
}

// Takes down one finished section, or everything that is not built yet.
export function removeFence(state, e) {
  const list = finished(e) ? [e] : sections(state, e.team).filter((s) => !finished(s));
  for (const s of list) {
    refund(state, fencePrice([s]), finished(s) ? 0.5 : 1 - s.progress, e.team);
    forget(state, s);
    state.entities.splice(state.entities.indexOf(s), 1);
  }
}

/* ---- The rivals ---- */

// Works out where a rival will build its fence. `ai.fence` is the plan, and
// `side.fence` what was built.
export function planRival(state, team) {
  const side = state.sides[team];
  if (side.ai && !side.fence) side.ai.fence ??= suggestedFence(state, team);
}

// True where a new building of a rival would block the way to its gate, or stand
// against its fence. The line is known from the start, so the way stays open.
export function blocksRoad(state, team, p, r) {
  planRival(state, team);
  const side = state.sides[team],
    line = side.fence ?? side.ai.fence;
  if (line.some((s) => far(s, p) < r + 4)) return true;
  const homes = state.entities.filter((e) => e.team === team && (e.kind === 'nest' || e.kind === 'barracks'));
  return line.some((gate) =>
    gate.gate &&
    homes.some((h) => {
      const t = clamp(((p.x - h.x) * (gate.x - h.x) + (p.z - h.z) * (gate.z - h.z)) / (square(h, gate) || 1), 0, 1);
      return far(p, { x: h.x + (gate.x - h.x) * t, z: h.z + (gate.z - h.z) * t }) < r + 2.4;
    }),
  );
}

// Builds, repairs and upgrades the fence of a rival. `plan` comes from difficulty.js:
// { at: seconds before it starts, level: the highest level }. Runs with every decision
// of the rival. Returns true while the rival has to save leaves for its fence.
export function rivalFence(state, team, plan) {
  if (!plan || state.time < plan.at) return false;
  const side = state.sides[team],
    ai = side.ai;
  if (!side.fence) {
    planRival(state, team);
    const price = fencePrice(ai.fence);
    if (side.leaf < price.leaf) return true;
    if (!buildFence(state, [], ai.fence, team)) {
      // Places that were taken just now are filled later.
      remember(state, ai.fence, team);
      ai.fence = undefined;
      // With more rivals this would only be noise.
      if (state.sides.length === 2)
        tell(state, 'alert', { ...homeOf(state, team), team }, (p) => p !== team && 'Scouts report a fence around the rival nest!');
    }
    return false;
  }
  const all = sections(state, team),
    sites = all.filter((e) => !finished(e));
  if (sites.length) {
    const busy = state.entities.some((e) => e.team === team && e.kind === 'worker' && e.order === 'build' && sites.some((s) => s.id === e.target));
    if (!busy) sendWorkers(state, [], sites, team);
    return false;
  }
  if (state.time < (ai.mend ?? 0)) return false;
  // No repairs while an enemy army stands there.
  const army = state.entities.filter((e) => isUnit(e.kind) && e.kind !== 'worker' && alive(e) && !friends(state, e.team, team));
  if (placed(state, team).some((p) => army.some((u) => far(p, u) < 13))) return false;
  ai.mend = state.time + 15;
  if (mendFence(state, [], team) !== 'The fence is in good shape') return false;
  const next = nextLevel(state, team);
  if (next && !next.busy && next.level <= plan.level && side.age >= next.age && side.leaf > next.cost.leaf + 60 && side.amber > next.cost.amber + 40)
    upgradeFence(state, team);
  return false;
}

/* ---- Walking and breaking in ---- */

// What stops each colony. Your own gates let your ants and those of your ally through. A
// fence that is still being built stops nobody. For every colony: `own` is its fence,
// `walls` the fences of its enemies, `open` the ground it cannot walk on, and `solid`
// that ground with `walls`.
export function addFences(world, state) {
  const all = state.entities.filter((e) => isFence(e.kind) && e.hp > 0);
  if (!all.length) {
    world.solid = world.open = state.sides.map(() => world.blocks);
    world.walls = world.own = state.sides.map(() => []);
    return;
  }
  const ground = world.blocks,
    up = all.filter(finished),
    teams = state.sides.map((_, team) => team);
  world.own = teams.map((team) => up.filter((e) => e.team === team));
  world.walls = teams.map((team) => up.filter((e) => !friends(state, e.team, team)));
  world.open = teams.map((team) => ground.concat(up.filter((e) => e.kind === 'fence' && friends(state, e.team, team))));
  world.solid = world.open.map((list, team) => list.concat(world.walls[team]));
  world.blocks = ground.concat(all);
}

// Fighters without an order use their fence: they do not run out to an enemy on the
// other side. Returns undefined when no fence of their own is in between, the place to
// shoot from, or null when `u` can only wait until the enemy breaks in.
export function holdPoint(state, walls, u, foe, reach) {
  if (!walls.length || flies(u.kind) || clearLine(u, foe, 0.4, walls)) return;
  const nest = state.entities.find((e) => e.kind === 'nest' && e.team === u.team);
  // An enemy that is already inside is fought.
  if (!nest || far(foe, nest) < far(u, nest)) return;
  const d = far(u, foe);
  if (d <= reach) return u;
  const k = (d - reach + 0.3) / d,
    p = { x: u.x + (foe.x - u.x) * k, z: u.z + (foe.z - u.z) * k };
  return clearLine(u, p, 0.4, walls) ? p : null;
}

// The first section that a path runs into.
function firstWall(from, path, r, walls) {
  let a = from;
  for (const b of path) {
    const long = far(a, b);
    let hit,
      soon = Infinity;
    for (const w of walls) {
      const t = long ? clamp(((w.x - a.x) * (b.x - a.x) + (w.z - a.z) * (b.z - a.z)) / (long * long), 0, 1) : 0,
        d = far(w, { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t });
      if (d < w.r + r - 0.02 && t < soon) ((soon = t), (hit = w));
    }
    if (hit) return hit;
    a = b;
  }
}

// Finds a way that may lead through an enemy fence. `wall` is the section to break.
// `squeeze` allows narrow gaps between buildings when there is no other way. The search
// stops where every way is longer than `most`.
export function findWay(from, to, r, world, team, goal, squeeze, most) {
  const path = findPath(from, to, r, world.open[team], goal, squeeze ? necksOf(world, team) : undefined, most),
    wall = world.walls[team].length && firstWall(from, path, r, world.walls[team]);
  if (!wall) return { path };
  // A longer way than through the fence and DETOUR is of no use either.
  const around = findPath(from, to, r, world.solid[team], goal, undefined, Math.min(most ?? Infinity, (measure([from, ...path]) + DETOUR) * 1.15 + 5)),
    gap = (p) => (goal ? far(p, goal) - goal.r : far(p, to));
  return gap(around.at(-1)) < gap(path.at(-1)) + 1.2 &&
    measure([from, ...around]) < measure([from, ...path]) + DETOUR
    ? { path: around }
    : { path, wall };
}

// The way for one ant. When a fence is in the way, the ant remembers which section.
export function wayFor(state, world, u, to, goal, target) {
  if (!world.walls[u.team].length || u.kind === 'worker' || isFence(target.kind))
    return findPath(u, to, u.r, world.solid[u.team], goal, necksOf(world, u.team));
  const { path, wall } = findWay(u, to, u.r, world, u.team, goal, true);
  if (wall) ((u.breach = wall.id), (u.breachEnd = state.time + 6), (u.look = state.time + 0.3));
  return path;
}

// The section an ant is breaking, unless an enemy it can reach comes close.
export function breaching(state, world, u) {
  if (u.breach === undefined) return;
  const wall = world.all.get(u.breach);
  // An ant told to walk somewhere does not stop to fight.
  if (alive(wall) && u.order === 'move' && state.time < u.breachEnd) return wall;
  if (alive(wall) && state.time < u.breachEnd) {
    if (state.time < u.look) return wall;
    u.look = state.time + 0.3;
    const reach = u.r + (info(u.kind).range ?? 0.6);
    const foe = world.foes[u.team].find(
      (e) =>
        alive(e) &&
        !isFence(e.kind) &&
        canHit(state, u, e) &&
        (far(u, e) < reach + e.r || (isUnit(e.kind) && far(u, e) < 7 && clearLine(u, e, u.r * 0.6, world.walls[u.team]))),
    );
    if (!foe) return wall;
    u.target = foe.id;
  }
  u.breach = u.path = u.goal = undefined;
}
