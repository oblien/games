// The crew's bots and the autopilot in the Big Garden: mow what the saw can cut, sell in time, hold ropes, fight pests. They never
// spend money, that is for people. Only sticks and BOOST come out of here, the same as from a player.
import { GARDEN, GRASS } from '../../content-garden.js';
import { SKILLS } from '../../content.js';
import { distAt, onRug } from '../arenas.js';
import { WILD, MOWN } from '../lawn.js';
import { boost, live } from '../world.js';
import { flow, lead, trace, clear, cellAt, cellX, cellZ } from './paths.js';
import { damage } from './grass.js';
import { hard } from './harvest.js';
import { isOpen, share } from './beds.js';

const near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const DIRS = 20;

/** Hook think. @returns {{x:number,z:number}} stick */
export function think(w, m, dt) {
  const b = (m.brain.crew ??= { wait: 0, pace: 1, aim: null, selling: false, path: null, still: 0, px: m.x, pz: m.z, escape: 0, yaw: m.yaw });
  b.wait -= dt;
  if (b.wait <= 0) {
    const skill = SKILLS[w.opts.skill] ?? SKILLS.gardener;
    b.wait = 0.16 + skill.react * 0.4 + w.rng.range(0, 0.08);
    b.pace = skill.pace;
    b.stay = false;
    stuck(w, m, b);
    decide(w, m, b);
  }
  if (b.stay) return { x: 0, z: 0 };
  let yaw = b.yaw;
  if (b.aim) {
    const d = near(b.aim, m);
    if (d < 0.3) return { x: 0, z: 0 };
    yaw = Math.atan2(b.aim.x - m.x, b.aim.z - m.z);
  }
  return { x: Math.sin(yaw) * b.pace, z: Math.cos(yaw) * b.pace };
}
/** Pushed against something for a while: drive somewhere else for a moment. */
function stuck(w, m, b) {
  const moved = Math.hypot(m.x - b.px, m.z - b.pz);
  b.still = moved < 0.35 && !m.sell && m.stun <= 0 ? b.still + 1 : 0;
  b.px = m.x;
  b.pz = m.z;
  if (b.still > 5) (b.still = 0), (b.escape = w.t + 0.7), (b.path = null), (b.away = w.rng.range(0, Math.PI * 2));
}

function decide(w, m, b) {
  b.aim = null;
  if (w.t < b.escape) return void (b.yaw = b.away);
  const s = w.arena.stalls[0], pests = w.m.pests;
  // 1. Hay to the stall. Near the end of the clock every bale is worth nothing, so sell a little earlier.
  const load = m.pack.length / (m.packRoom || 12);
  if (load >= 0.8 || (load > 0.35 && near(s, m) < 7)) b.selling = true;
  if (!m.pack.length) b.selling = false;
  if (b.selling) {
    if (onRug({ ...s, rx: s.rx - 0.7, rz: s.rz - 0.6 }, m.x, m.z)) return void (b.stay = true);
    b.path = null;
    b.aim = near(s, m) < 5 ? { x: s.x, z: s.z } : lead(w.arena, stallWay(w), m.x, m.z) ?? s;
    return;
  }
  // 2. Weeds, moles with loot and Old Bramble.
  const foe = target(w, m, b);
  if (foe) {
    b.path = null;
    const d = near(foe, m), straight = clear(w.arena, m.x, m.z, foe.x, foe.z);
    if (!straight) return void (b.aim = lead(w.arena, wayTo(w, foe), m.x, m.z) ?? foe);
    const facing = ((foe.x - m.x) * Math.sin(m.yaw) + (foe.z - m.z) * Math.cos(m.yaw)) / (d || 1);
    if (m.charges > 0) {
      b.aim = foe;
      if (d < 6.5 && facing > 0.96) boost(w, m);
      return;
    }
    // Waiting for BOOST: circle around it with the rope across.
    const a = Math.atan2(m.x - foe.x, m.z - foe.z) + 0.7;
    b.aim = { x: foe.x + Math.sin(a) * 4.6, z: foe.z + Math.cos(a) * 4.6 };
    if (distAt(w.arena, b.aim.x, b.aim.z) < 0.7) b.aim = foe;
    if (foe !== pests.bramble) b.aim = foe;
    return;
  }
  // 3. Hold the other end of a person's rope: drive beside them.
  const mate = m.rope && m.rope < 9 ? w.mowers[m.rope - 1] : null;
  if (mate && !mate.auto && mate.v > 2.5 && load < 0.75) {
    const side = Math.cos(mate.yaw) * (m.x - mate.x) - Math.sin(mate.yaw) * (m.z - mate.z) > 0 ? 1 : -1;
    const x = mate.x + Math.cos(mate.yaw) * side * 6.5 + Math.sin(mate.yaw) * (1.5 + mate.v * 0.4), z = mate.z - Math.sin(mate.yaw) * side * 6.5 + Math.cos(mate.yaw) * (1.5 + mate.v * 0.4);
    if (distAt(w.arena, x, z) > 0.8 && clear(w.arena, m.x, m.z, x, z)) return void (b.aim = { x, z });
  }
  // 4. Mow: the best strip in sight, otherwise the way to the next good patch.
  const best = strip(w, m);
  if (best.score > 3.2 || (best.score > 1.4 && !b.path)) {
    b.path = null;
    return void (b.yaw = best.yaw);
  }
  if (!b.path || !b.path.length || w.t > b.until) search(w, m, b);
  if (b.path) follow(w, m, b);
  else b.stay = !m.pack.length;
  if (!b.path && m.pack.length) b.selling = true;
}
/** How much the crew's saw does to the grass of a bed: 1 cuts in one go, 0.1 hopeless. */
const ease = (w, bed) => {
  const need = (GRASS[bed - 1].hits * hard(w)) / damage(w.m.crew.level[0], false);
  return need <= 4 ? 1 : need <= 9 ? 0.45 : need <= 20 ? 0.12 : 0.02;
};
/** The newest bed counts more: it opens the next gate. */
function worth(w) {
  const v = [0], beds = w.m.beds;
  for (let bed = 1; bed <= 7; bed++) v[bed] = beds.open[bed] && !(bed === 7 && !isOpen(w, 6)) ? ease(w, bed) * (beds.open[bed + 1] || bed === 7 ? 0.8 : 1.15) : 0;
  return v;
}
/** Look around: which direction has the most standing grass in a strip as wide as the saw? */
function strip(w, m) {
  const { arena, lawn } = w, value = worth(w), half = Math.max(0.5, m.width / 2 - 0.35), mates = live(w).filter((o) => o !== m && near(o, m) < 9);
  let best = { score: -1e9, yaw: m.yaw };
  for (let k = 0; k < DIRS; k++) {
    const yaw = m.yaw + (k / DIRS) * Math.PI * 2, sx = Math.sin(yaw), sz = Math.cos(yaw);
    let score = Math.cos(yaw - m.yaw) * 1.6 + w.rng.range(0, 0.3), grass = 0;
    for (let r = 1.4; r <= 9; r += 1.1) {
      const x = m.x + sx * r, z = m.z + sz * r;
      if (distAt(arena, x, z) < 0.75) {
        if (r < 3) score -= 6;
        break;
      }
      const fade = 1 - r * 0.07;
      for (const side of [-half, 0, half]) {
        const i = lawn.index(x + sz * side, z - sx * side);
        if (i >= 0 && arena.grass[i] && lawn.own[i] === WILD) grass += value[arena.bed[i]] * fade;
      }
      // Along the edge of what is mown: straight lanes without leftovers.
      const e = lawn.index(x + sz * (half + 0.7), z - sx * (half + 0.7)), f = lawn.index(x - sz * (half + 0.7), z + sx * (half + 0.7));
      if (grass > 0 && ((e >= 0 && lawn.own[e] === MOWN) || (f >= 0 && lawn.own[f] === MOWN))) grass += 0.16 * fade;
    }
    for (const o of mates) {
      const dx = o.x - m.x, dz = o.z - m.z, d = Math.hypot(dx, dz) || 1;
      if (d < 5) score -= Math.max(0, (dx * sx + dz * sz) / d) * (5 - d) * 0.9;
    }
    score = grass > 0.6 ? score + grass : score * 0.2 - 2;
    if (score > best.score) best = { score, yaw };
  }
  return best;
}
/** Nothing worth mowing in sight: pick a patch by its distance on the ground, away from where the others are going. */
function search(w, m, b) {
  const { arena, lawn } = w, from = flow(arena, [cellAt(arena, m.x, m.z)], (w.m.scratch ??= new Int16Array(arena.N))), value = worth(w);
  const others = live(w).filter((o) => o !== m).map((o) => o.brain.crew?.target ?? o);
  let best = null, cost = 1e9;
  for (let i = w.rng.int(0, 2); i < lawn.N; i += 3) {
    if (lawn.own[i] !== WILD || !arena.grass[i] || from[i] < 0 || !value[arena.bed[i]]) continue;
    const x = lawn.x(i), z = lawn.z(i);
    let c = from[i] * 0.5 + 24 * (1.15 - value[arena.bed[i]]);
    for (const o of others) c += Math.max(0, 9 - Math.hypot(o.x - x, o.z - z)) * 1.6;
    // A tuft among tufts is better than a single one.
    c -= (lawn.own[i + 2] === WILD) + (lawn.own[i - 2] === WILD) + (lawn.own[i + arena.W * 2] === WILD) + (lawn.own[i - arena.W * 2] === WILD);
    if (c < cost) (cost = c), (best = i);
  }
  b.until = w.t + 5;
  if (best === null) return void ((b.path = null), (b.target = null));
  b.target = { x: cellX(arena, best), z: cellZ(arena, best) };
  b.path = trace(arena, from, best).reverse().filter((_, k) => k % 3 === 0);
  b.path.push(best);
}
function follow(w, m, b) {
  const a = w.arena;
  let to = null;
  while (b.path.length) {
    const i = b.path[0], p = { x: cellX(a, i), z: cellZ(a, i) };
    if (near(p, m) < 1.3 || (b.path.length > 1 && clear(a, m.x, m.z, cellX(a, b.path[1]), cellZ(a, b.path[1])))) b.path.shift();
    else {
      to = p;
      break;
    }
  }
  if (!to) return void (b.path = null);
  b.aim = to;
}

/** Something to ram. Weeds close by, moles that carry loot, and Old Bramble when he is awake. */
function target(w, m) {
  const p = w.m.pests, boss = p.bramble;
  for (const o of w.movers) {
    if (o.kind === 'weed' && near(o, m) < 11 && isOpen(w, o.bed)) return o;
    if (o.kind === 'mole' && o.state === 1 && near(o, m) < 6 && m.pack.length < m.packRoom) return o;
  }
  if (boss.hp > 0 && boss.state) {
    const rest = [1, 2, 3, 4, 5, 6].filter((bed) => !w.m.beds.finished[bed]);
    // All of them when the beds are done or time gets short, otherwise every second one.
    if (!rest.length || w.len - w.t < 75 || (m.slot % 2 === 0 && share(w, 6) > 0.9)) return boss;
  }
  return null;
}

// ---- ways everybody shares, made again when a gate opens

function shared(w, key, make) {
  const open = w.m.beds.open.reduce((sum, v, k) => sum + (v ? 1 << k : 0), 0), c = (w.m.ways ??= {});
  if (c[key]?.open !== open) c[key] = { open, field: make() };
  return c[key].field;
}
export const stallWay = (w) => shared(w, 'stall', () => flow(w.arena, [cellAt(w.arena, w.arena.stalls[0].x, w.arena.stalls[0].z)]));
export const shopWay = (w) => shared(w, 'shop', () => flow(w.arena, [cellAt(w.arena, w.arena.shop.x, w.arena.shop.z)]));
/** Way to something that does not move much. */
function wayTo(w, o) {
  const at = cellAt(w.arena, o.x, o.z), c = (w.m.hunt ??= {});
  if (c.at !== at && w.t > (c.next ?? 0)) (c.at = at), (c.next = w.t + 0.5), (c.field = flow(w.arena, [at], c.field));
  return c.field ?? stallWay(w);
}
