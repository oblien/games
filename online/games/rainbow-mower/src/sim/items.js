// Item bubbles and what the nine items do. System, see Hooks in world.js. OWNER: core.
import { RUMBLE, PACK } from '../tune.js';
import { ITEMS, BALE_GOLD } from '../content.js';
import { MOVERS } from '../protocol.js';
import { cellsOf, collide, distAt } from './arenas.js';
import { WILD, GOLDEN } from './lawn.js';
import { addMover, call, dropMover, emit, flying, live, packSize, ram, rivals, scatter, sellAll, toss, tower } from './world.js';
import { wakeGoose } from './goose.js';

const item = Object.fromEntries(ITEMS.map((i) => [i.id, i])), HILL = MOVERS.indexOf('molehill');
const near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

/** ITEM was pressed, by a person or a bot. @returns {boolean} true when the item is gone */
export function useItem(w, m) {
  if (w.t < 0 || w.over || w.frozen || w.pause > 0 || m.stun > 0 || m.air > 0 || !m.item) return false;
  const used = m.item;
  m.aim = { x: m.x, z: m.z, to: -1 }; // the effect may move it, the pages see it in the event
  const k = w.out.length;
  if (!call(w, 'use', m, used)) return false;
  m.item = 0;
  // Before everything the item caused, so the pages show the throw first.
  w.out.splice(k, 0, { type: 'use', slot: m.slot, item: used - 1, ...m.aim });
  return true;
}

/** A free place up to `far` metres in front of a mower. */
function ahead(w, m, far) {
  for (let d = far; d > 0.6; d -= 0.5) {
    const x = m.x + Math.sin(m.yaw) * d, z = m.z + Math.cos(m.yaw) * d;
    if (distAt(w.arena, x, z) > 0.4) return { x, z };
  }
  return { x: m.x, z: m.z };
}
/** Leave a molehill behind a mower. Also used by the feud card Mole Union. */
export function molehill(w, m) {
  const own = w.movers.filter((o) => o.kind === 'molehill' && o.by === m.slot && !o.state);
  if (own.length > 2) dropMover(w, own[0]);
  const p = { x: m.x - Math.sin(m.yaw) * 1.8, z: m.z - Math.cos(m.yaw) * 1.8 };
  collide(w.arena, p, 0.6);
  return addMover(w, { kind: 'molehill', by: m.slot, ...p, yaw: m.yaw, left: item.mole.life });
}
/** Paint a circle for m and knock everybody else out of it. Gold stays: it wants to be mown. */
export function blast(w, m, x, z, r) {
  for (const i of cellsOf(w.arena, { x, z, rx: r, rz: r, oval: true })) {
    const { own, home } = w.lawn;
    if (own[i] !== m.value && own[i] !== GOLDEN && !(home[i] && home[i] !== m.value)) w.lawn.set(i, m.value, w.t);
  }
  emit(w, 'blast', { slot: m.slot, x, z, r });
  for (const o of live(w)) if (rivals(m, o) && Math.hypot(o.x - x, o.z - z) < r) ram(w, m, o, 2, 0, { x, z });
}
/** Turn a circle back into tall wild grass. Porches and gold stay. */
export function overgrow(w, m, x, z, r) {
  for (const i of cellsOf(w.arena, { x, z, rx: r, rz: r, oval: true })) if (w.lawn.own[i] !== WILD && w.lawn.own[i] !== GOLDEN && !w.lawn.home[i]) w.lawn.set(i, WILD, w.t);
  emit(w, 'overgrow', { slot: m.slot, x, z, r });
}

/** Everybody from most to least lawn. */
export const ranking = (w) => live(w).sort((a, b) => w.lawn.count[b.value] - w.lawn.count[a.value] || b.coins - a.coins || a.slot - b.slot);
/** 0 top, 1 middle, 2 bottom third. Two teams: 0 the leading one, 2 the other, 1 while it is close. */
export function third(w, m) {
  if (w.t < 5) return 1;
  const { count } = w.lawn, others = live(w).filter((o) => o.value !== m.value);
  if (new Set(others.map((o) => o.value)).size === 1) {
    const lead = (count[m.value] - count[others[0].value]) / w.arena.mowable;
    return lead > 0.03 ? 0 : lead < -0.03 ? 2 : 1;
  }
  const order = ranking(w);
  return Math.min(2, Math.floor((order.indexOf(m) * 3) / order.length));
}
/** What the next bubble holds. It suits whoever is closest: help for the last, nothing big for the leader. */
function fill(w, spot) {
  const m = live(w).sort((a, b) => near(a, spot) - near(b, spot))[0], k = m ? third(w, m) : 1;
  return 1 + w.rng.weighted(ITEMS.map((it, i) => [i, it.weight[k]]));
}

const effects = {
  boom(w, m, it) {
    const p = (m.aim = { ...ahead(w, m, it.ahead), to: -1 });
    addMover(w, { kind: 'bomb', by: m.slot, x: p.x, z: p.z, y: 9, yaw: m.yaw, age: 0 });
  },
  turbo: (w, m, it) => (m.turbo = it.time),
  mega: (w, m, it) => (m.mega = it.time),
  double: (w, m, it) => (m.double = it.bales),
  cash(w, m) {
    if (!m.pack.length) return false;
    sellAll(w, m);
  },
  mole: (w, m) => molehill(w, m),
  magnet(w, m, it) {
    m.magnet = it.time;
    m.pullAt = w.t + 0.1;
    m.robAt = w.t + 0.4;
  },
  overgrow(w, m, it) {
    const p = (m.aim = { ...ahead(w, m, it.ahead), to: -1 });
    overgrow(w, m, p.x, p.z, it.radius);
  },
  goose(w, m, it) {
    const order = ranking(w), others = order.filter((o) => rivals(m, o));
    const above = order.slice(0, order.indexOf(m)).filter((o) => rivals(m, o)).at(-1) ?? others[0];
    const prey = w.mode === 'rumble' ? above : others.sort((a, b) => b.pack.length - a.pack.length)[0];
    if (!prey) return false;
    wakeGoose(w, { target: prey.slot, time: it.time });
    m.aim.to = prey.slot;
  },
};

/** Fills w.bubbles (0 empty, else index in ITEMS + 1), gives them to mowers that touch a spot, runs the effects. */
export const items = {
  id: 'items',
  setup(w) {
    w.bubbles = w.arena.spots.map((s) => fill(w, s));
    w.m.bubbleAt = w.arena.spots.map(() => 0);
  },
  step(w, dt) {
    w.arena.spots.forEach((s, k) => {
      if (!w.bubbles[k]) {
        if (w.t >= w.m.bubbleAt[k]) w.bubbles[k] = fill(w, s);
        return;
      }
      const m = live(w).find((o) => !o.item && o.stun <= 0 && !flying(o) && near(o, s) < RUMBLE.bubbleReach);
      if (!m) return;
      m.item = w.bubbles[k];
      w.bubbles[k] = 0;
      w.m.bubbleAt[k] = w.t + RUMBLE.bubbleBack;
      emit(w, 'item', { slot: m.slot, item: m.item - 1, x: s.x, z: s.z });
    });
    for (const o of [...w.movers]) {
      if (o.kind === 'bomb') bomb(w, o, dt);
      if (o.kind === 'molehill') hill(w, o, dt);
    }
    for (const m of live(w)) if (m.magnet > 0 && m.stun <= 0 && !flying(m)) magnet(w, m);
  },
  use(w, m, n) {
    const it = ITEMS[n - 1];
    return !!it && effects[it.id](w, m, it) !== false;
  },
  save: (w) => [w.bubbles, w.m.bubbleAt.map((t) => Math.round(t * 10) / 10)],
  load(w, data) {
    if (!Array.isArray(data) || data[0]?.length !== w.arena.spots.length) return;
    w.bubbles = data[0].map((n) => (n > 0 && n <= ITEMS.length ? n : 0));
    w.m.bubbleAt = data[1].map((t) => Number(t) || 0);
  },
};

function bomb(w, o, dt) {
  const it = item.boom, fall = it.delay * 0.55, m = w.mowers[o.by];
  o.age += dt;
  o.y = o.age < fall ? 9 * (1 - (o.age / fall) ** 2) : 0;
  o.state = o.age < fall ? 0 : 1;
  o.yaw += dt * 6;
  if (o.age < it.delay) return;
  dropMover(w, o);
  if (m) blast(w, m, o.x, o.z, it.radius);
}
/** state: 0 waits, 1 somebody went up, 2 flattened. The last two only live long enough to be seen. */
function hill(w, o, dt) {
  o.left -= dt;
  if (o.left <= 0) return dropMover(w, o);
  if (o.state) return;
  const boss = w.mowers[o.by];
  for (const m of live(w)) {
    if (!boss || !rivals(boss, m) || m.stun > 0 || flying(m) || near(m, o) > item.mole.radius) continue;
    emit(w, 'bump', { slot: m.slot, kind: HILL, x: o.x, z: o.z });
    o.left = 0.7;
    if (m.dash > 0) return void (o.state = 2);
    if (m.safe > 0 || m.frenzy > 0) return void (o.state = 2);
    o.state = 1;
    const count = scatter(w, m, item.mole.lose);
    if (count) emit(w, 'drop', { slot: m.slot, count });
    m.safe = Math.max(m.safe, 1.5);
    toss(w, m, 0.8, 1.7, { x: Math.sin(m.yaw) * 3, z: Math.cos(m.yaw) * 3 });
    return;
  }
}
/** One loose bale after the other jumps onto the tower, and the neighbours lose some, too. */
function magnet(w, m) {
  const it = item.magnet, room = () => m.pack.length < packSize(w, m);
  const grab = (value, x, z) => {
    m.pack.push(value);
    tower(m);
    emit(w, 'take', { slot: m.slot, x, z, count: 1, gold: value === BALE_GOLD ? 1 : 0 });
    if (!room()) emit(w, 'full', { slot: m.slot });
  };
  if (w.t >= m.pullAt && room()) {
    let best = -1, d = it.pull;
    w.loose.forEach((b, k) => w.t - b.at > PACK.freeAfter / 2 && near(b, m) < d && ((d = near(b, m)), (best = k)));
    if (best >= 0) {
      const [b] = w.loose.splice(best, 1);
      m.pullAt = w.t + RUMBLE.magnetEvery;
      grab(b.value, b.x, b.z);
    }
  }
  if (w.t < m.robAt) return;
  m.robAt = w.t + it.every;
  for (const o of live(w)) {
    if (!rivals(m, o) || o.safe > 0 || o.frenzy > 0 || flying(o) || !o.pack.length || !room() || near(o, m) > it.steal) continue;
    const value = o.pack.pop();
    tower(o);
    o.stat.lost++;
    m.stat.stolen++;
    o.stat.by[m.slot]++;
    emit(w, 'drop', { slot: o.slot, count: 1 });
    grab(value, o.x, o.z);
  }
}
