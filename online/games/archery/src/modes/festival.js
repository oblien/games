// King's Festival: everybody for himself. Three events in random order, a podium after each, then the finale.
//   fair    Target Fair on Fountain Square: straw, pigeons, a golden goose, turnips. Arrows do not hurt, but they knock hats off
//   last    Last Hat Standing on the Aqueduct: the hats on your head are your lives
//   king    King of the Keep on Sun Court: alone on top a hat grows on your head every two seconds
//   rumble  Royal Rumble: everybody wears all he has won, a defeat scatters four, the tallest tower at the bell wins it all
// The score of every event is simply the number of hats on the head.
import { CFG } from '../config.js';
import { HAT_INDEX } from '../data/hats.js';
import { FESTIVAL, HECKLE } from '../data/modes.js';
import { addMover, addZone, freeSpot } from '../sim/abilities.js';
import { inside, pushOut } from '../sim/collide.js';
import { emit, r2, setStatus } from '../sim/combat.js';
import { loseHats, makeHat, popHats } from '../sim/hats.js';
import { baseRules, freshField, spawn, strip } from '../sim/world.js';
import { castBots } from '../bots/cast.js';
import { heckle, sit, stepHecklers } from './hecklers.js';
import { loadPickups, placePickups, savePickups, stepPickups } from './pickups.js';
import { stepBridge } from './showdown.js';
import { ignoreMovers, rememberTargets, struck, watchMovers } from './targets.js';

const INTRO = 5, STACK = 20; // hats that fit on a head in this mode
const RULES = {
  fair: { damage: 0, plain: true, sameBow: true, maxHats: STACK, respawn: 1 },
  last: { respawn: 1.5, ownHat: false },
  king: { respawn: 2.5, maxHats: STACK },
  rumble: { respawn: 2, ownHat: false, maxHats: STACK },
};
const PICKUPS = { fair: { pies: false, crates: false }, last: { pies: false }, king: {}, rumble: {} };
const field = (w) => w.archers.filter((a) => !a.free);
const setRules = (w, event) => (w.rules = { ...baseRules(), teams: false, save: false, ...RULES[event] });
/** Hats of an archer in this event: on his head, waiting for his return, and points that do not fit on the head any more. */
const hatsOf = (w, a) => a.hats.length + (w.m.keep[a.slot]?.length ?? 0) + (w.m.over[a.slot] ?? 0);

export default {
  id: 'festival',
  rules: { teams: false, save: false },
  start(w, opts = {}) {
    const order = opts.order ?? [...w.rng.shuffle(['fair', 'last', 'king']), 'rumble'];
    w.m = { phase: 'intro', ends: 0, event: order[0], i: 0, order, total: {}, tower: {}, now: {}, place: null, onehit: 0, t0: 0, cutAt: 0, shake: 0, keep: {}, over: {}, leave: {}, fallen: [], marks: {}, on: 15, growAt: 0, spawnAt: {} };
    castBots(w);
    for (const a of field(w)) (w.m.total[a.slot] = 0), (w.m.tower[a.slot] = []);
    begin(w);
  },
  step(w, dt) {
    const m = w.m;
    stepHecklers(w, dt);
    for (const slot in m.leave) {
      if (w.time < m.leave[slot]) continue;
      delete m.leave[slot];
      if (!w.archers[slot].alive && m.phase === 'play') sit(w, w.archers[slot]);
    }
    returnHats(w);
    if (m.phase === 'intro') {
      if (w.time >= m.ends) play(w);
    } else if (m.phase === 'play') {
      stepPickups(w);
      EVENT[m.event].step(w, dt, (w.time - m.t0) / 1000);
      count(w);
      if (w.time >= m.ends || EVENT[m.event].done?.(w)) finishEvent(w);
    } else if (!w.result) {
      grow(w);
      if (w.time >= m.ends) next(w);
    }
  },
  spawnPoint(w, a) {
    return w.map.segment ? bridgeSpot(w, a) : openSpot(w, a);
  },
  beforeDrop(w, a) {
    const m = w.m, lose = m.event === 'last' ? 1 : m.event === 'rumble' ? FESTIVAL.events.rumble.scatter : 99;
    if (m.phase !== 'play' || a.hats.length <= lose) return;
    const keep = a.hats.splice(0, a.hats.length - lose); // these stay his, he gets them back when he returns
    loseHats(w, keep);
    m.keep[a.slot] = keep.map((h) => [h.k, h.o]);
  },
  onDefeat(w, a) {
    const m = w.m;
    if (m.event !== 'last' || m.phase !== 'play' || m.keep[a.slot]?.length) return;
    a.respawnAt = Infinity; // the last hat is gone
    m.leave[a.slot] = Math.round(w.time + HECKLE.sit * 1000);
    m.fallen.push(a.slot);
  },
  onAction(w, a, name, d) {
    if (heckle(w, a, name, d)) return true;
    if (name !== 'shot' || w.m.phase === 'play') return false;
    emit(w, 'refuse', { i: a.slot, n: d.n ?? 0 });
    return true;
  },
  lateJoin(w, a) {
    const m = w.m;
    m.total[a.slot] = m.i; // one hat for every event he missed
    m.tower[a.slot] = Array.from({ length: m.i }, () => anyHat(w));
    if (m.event === 'last' && m.phase === 'play') return 'wait';
    dress(w, a);
  },
  status(w) {
    const m = w.m;
    return { phase: m.phase, ends: m.ends, event: m.event, i: m.i, order: m.order, total: m.total, now: m.now, ...(m.place ? { place: m.place } : {}), onehit: m.onehit };
  },
  goals: (w, a) => (w.m.phase === 'play' ? EVENT[w.m.event].goals(w, a) : [{ k: 'go', x: a.x, z: a.z, r: 2, w: 0.3 }]),
  save: (w) => ({ ...w.m, pick: savePickups(w) }),
  load(w, { pick, ...m }) {
    w.m = m;
    setRules(w, m.event);
    loadPickups(w, pick, PICKUPS[m.event]);
    if (m.onehit) w.mods.oneHit = true;
    if (m.phase === 'podium') w.rules.damage = 0;
    if (m.event === 'fair' && m.phase === 'play') watchMovers(w);
    if (m.event === 'last') for (const a of field(w)) if (m.fallen.includes(a.slot) && !a.alive) (a.out = true), (a.respawnAt = Infinity);
  },
};

// ---- flow ------------------------------------------------------------------------------------------------------------

const anyHat = (w) => w.rng.int(0, HAT_INDEX.pie);
/** Clear the stage, move to the map of the event, everybody in place. */
function begin(w) {
  const m = w.m, ev = FESTIVAL.events[m.event];
  if (m.i || w.map.id !== ev.map) freshField(w, { map: ev.map });
  Object.assign(m, { phase: 'intro', ends: Math.round(w.time + INTRO * 1000), place: null, onehit: 0, cutAt: 0, shake: 0, keep: {}, over: {}, leave: {}, fallen: [], marks: {}, on: 15, now: {}, spawnAt: {} });
  w.tomatoes = [];
  ignoreMovers(w);
  setRules(w, m.event);
  placePickups(w, PICKUPS[m.event]);
  if (m.i) castBots(w);
  for (const a of field(w)) {
    m.total[a.slot] ??= m.i;
    m.tower[a.slot] ??= Array.from({ length: m.total[a.slot] }, () => anyHat(w));
    m.marks[a.slot] = a.c.defeats;
    a.out = false;
    a.alive = false;
    strip(w, a);
  }
  for (const a of field(w)) {
    dress(w, a);
    spawn(w, a, openSpot(w, a), { safe: INTRO });
  }
  count(w);
  emit(w, 'phase', { p: 'intro', n: m.i, title: ev.name, sub: ev.text });
}
/** The hats an event starts with. */
function dress(w, a) {
  const m = w.m;
  if (m.event === 'last') for (let i = 0; i < FESTIVAL.events.last.lives; i++) a.hats.push(makeHat(w, a.hat, a.slot));
  if (m.event === 'rumble') for (const k of m.tower[a.slot].slice(0, FESTIVAL.events.rumble.wear)) a.hats.push(makeHat(w, k, 15));
}
function play(w) {
  const m = w.m;
  m.phase = 'play';
  m.t0 = Math.round(w.time);
  m.ends = Math.round(w.time + FESTIVAL.events[m.event].time * 1000);
  EVENT[m.event].begin?.(w);
  emit(w, 'phase', { p: 'play', n: m.i, title: 'Hats on!' });
}
/** Points of this event, public. */
function count(w) {
  const now = {};
  for (const a of field(w)) now[a.slot] = hatsOf(w, a);
  for (const k in now) if (now[k] !== w.m.now[k]) return void (w.m.now = now);
}
/** Best first. Ties: who defeated more in this event, then who has less so far. In Last Hat Standing whoever fell later stands higher, a guest who only watched comes last. */
function ranking(w) {
  const m = w.m, wins = (a) => a.c.defeats - (m.marks[a.slot] ?? 0);
  const fell = (a) => (m.fallen.includes(a.slot) ? m.fallen.indexOf(a.slot) : m.event === 'last' && a.out ? -1 : 99);
  return field(w).sort((a, b) => fell(b) - fell(a) || hatsOf(w, b) - hatsOf(w, a) || wins(b) - wins(a) || m.total[a.slot] - m.total[b.slot] || a.slot - b.slot);
}
function finishEvent(w) {
  const m = w.m, order = ranking(w), place = {};
  count(w);
  order.forEach((a, i) => {
    const b = order[i - 1], same = b && m.fallen.includes(a.slot) === m.fallen.includes(b.slot) && !m.fallen.includes(a.slot) && hatsOf(w, a) === hatsOf(w, b);
    place[a.slot] = same ? place[b.slot] : i + 1;
  });
  m.place = place;
  emit(w, 'bell', {});
  if (m.event === 'rumble') {
    const best = order[0], hats = Object.fromEntries(order.map((a) => [a.slot, hatsOf(w, a)]));
    m.total = hats;
    m.phase = 'podium';
    m.ends = Math.round(w.time + 3000);
    emit(w, 'over', { win: best.slot, why: 'festival' });
    w.result = { win: best.slot, why: 'festival', score: null, hats };
    return;
  }
  // Podium: everybody in one row, the prizes land on the heads one by one.
  Object.assign(m, { phase: 'podium', ends: Math.round(w.time + FESTIVAL.podium * 1000), onehit: 0, shake: 0, keep: {}, over: {}, leave: {}, growAt: Math.round(w.time + 1400) });
  EVENT[m.event].end?.(w);
  w.rules = { ...w.rules, damage: 0, ownHat: false, plain: true };
  w.mods.oneHit = false;
  w.zones.length = 0;
  loseHats(w, w.loose.splice(0));
  for (const mover of w.movers.splice(0)) loseHats(w, mover.hats ?? []);
  order.forEach((a, i) => {
    const prize = FESTIVAL.prize[Math.min(place[a.slot], FESTIVAL.prize.length) - 1];
    m.total[a.slot] += prize;
    for (let k = 0; k < prize; k++) m.tower[a.slot].push(anyHat(w));
    strip(w, a);
    sit(w, a, false);
    spawn(w, a, row(w, i, order.length), { safe: FESTIVAL.podium });
  });
  emit(w, 'phase', { p: 'podium', n: m.i, title: FESTIVAL.events[m.event].name });
}
function row(w, i, n) {
  const x = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.min(1.5, 10.5 / n), at = { sunCourt: [32 + x, 27.2], fountainSquare: [x, -5.3], aqueduct: [x, -1.8] }[w.map.id];
  return freeSpot(w, { x: at[0], y: 0, z: at[1] });
}
/** Towers grow on the podium, one hat each every third of a second. */
function grow(w) {
  const m = w.m;
  if (w.time < m.growAt) return;
  m.growAt = Math.round(w.time + 330);
  for (const a of field(w)) {
    const want = m.tower[a.slot] ?? [], n = a.hats.length;
    if (!a.alive || n >= Math.min(want.length, STACK)) continue;
    a.hats.push(makeHat(w, want[n], 15));
    emit(w, 'score', { i: a.slot, n: n + 1, why: 'podium' });
  }
}
function next(w) {
  w.m.i++;
  w.m.event = w.m.order[w.m.i];
  begin(w);
}
/** Whoever has come back gets the hats that waited for him. */
function returnHats(w) {
  for (const slot in w.m.keep) {
    const a = w.archers[slot];
    if (!a.alive) continue;
    a.hats.unshift(...w.m.keep[slot].map(([k, o]) => makeHat(w, k, o)));
    delete w.m.keep[slot];
  }
}
/** Hats out of nowhere for an archer: they land on his head. */
function reward(w, a, n, why) {
  for (let i = 0; i < n; i++) {
    if (a.hats.length >= w.rules.maxHats) {
      w.m.over[a.slot] = (w.m.over[a.slot] ?? 0) + 1;
      continue;
    }
    const h = makeHat(w, anyHat(w), 15);
    a.hats.push(h);
    a.c.tallest = Math.max(a.c.tallest, a.hats.length);
    emit(w, 'grab', { i: a.slot, k: h.k, o: 15, id: h.id, n: a.hats.length });
  }
  emit(w, 'score', { i: a.slot, n, why });
}
const farthest = (w, a, list) => {
  let best = list[0], top = -1;
  for (const p of list) {
    let near = 30;
    for (const b of w.archers) if (b !== a && b.alive && !b.out) near = Math.min(near, Math.hypot(b.x - p.x, b.z - p.z));
    if (near + w.rng() * 3 > top) (top = near + w.rng() * 3), (best = p);
  }
  return best;
};
const openSpot = (w, a) => farthest(w, a, w.map.segment ? bridge(w) : w.map.spawns.flat());
const bridgeSpot = (w, a) => farthest(w, a, bridge(w));
/** Free places on what is left of the Aqueduct and will still be there in a moment. */
function bridge(w) {
  const half = w.map.bounds.x1 - w.map.segment * Math.max(w.cut, w.m.shake || 0) - 1.2, list = [];
  for (let x = -half; x <= half + 0.01; x += 2.2) for (const z of [-2.6, 0, 2.6]) {
    const p = { x, y: 0, z };
    if (!pushOut(w.map, w.cut, p, 0.5) && inside(w.map, w.cut, p.x, p.z, 0.8) && !w.map.pads.some((q) => Math.hypot(q.x - x, q.z - z) < 1.6)) list.push({ x, z });
  }
  return list.length ? list : [{ x: 2, z: 0 }];
}

// ---- events ----------------------------------------------------------------------------------------------------------

const F = FESTIVAL.events, TURN = (20 * Math.PI) / 180;
const EVENT = {
  fair: {
    begin(w) {
      watchMovers(w);
      Object.assign(w.m, { spawnAt: { pigeon: 1, turnip: 5, goose: 0 }, free: {} });
    },
    end: ignoreMovers,
    step(w, dt, t) {
      const at = w.m.spawnAt, people = field(w).length;
      const straw = w.movers.filter((m) => m.k === 'straw').length + Object.values(w.m.free ?? {}).filter((x) => x > w.time).length;
      if (straw < Math.max(F.fair.straw, Math.ceil(people / 2) + 1)) addSocket(w, 'straw', 9);
      if (t >= at.pigeon) (at.pigeon += F.fair.pigeonEvery), addPigeon(w);
      if (t >= at.turnip) (at.turnip += F.fair.turnipEvery), addSocket(w, 'turnip', 4.5);
      if (F.fair.geese[at.goose] !== undefined && t >= F.fair.geese[at.goose]) at.goose++, addGoose(w, t);
      for (const m of w.movers) flyTarget(w, m, dt);
      rememberTargets(w);
      struck(w, (m, by) => by && paid(w, m, by));
      w.movers = w.movers.filter((m) => !m.gone);
      // A hit rival loses a hat, sees stars, and is left alone for a while.
      for (const [name, e] of [...w.events]) {
        if (name !== 'hit' || e.k !== 'arrow' || e.by < 0) continue;
        const a = w.archers[e.i];
        if (w.time < (a.fairSafe ?? 0)) continue;
        a.fairSafe = w.time + 100;
        if (!e.h) popHats(w, a, { n: 1, why: 'fair', by: w.archers[e.by] });
        setStatus(w, a, 'dizzy', F.fair.dizzy);
        a.safeUntil = w.time + (F.fair.dizzy + F.fair.safe) * 1000;
      }
    },
    goals(w, a) {
      const list = [], t = (w.time - w.m.t0) / 1000;
      for (const m of w.movers) {
        const v = { straw: 0.55, pigeon: 0.7, goose: 1, turnip: a.level < 3 ? 0.12 : -9 }[m.k];
        if (v > 0) list.push({ k: 'shoot', mover: m.id, x: m.x, y: m.y, z: m.z, w: v });
      }
      for (const h of w.loose) list.push({ k: 'grab', x: h.x, y: 0, z: h.z, id: h.id, w: 0.9 });
      const turn = a.slot * 1.3 + Math.floor(t / 4 + a.slot * 0.37) * 1.9; // from place to place around the fountain
      list.push({ k: 'go', x: Math.cos(turn) * 10, z: Math.sin(turn) * 9, r: 1.5, w: 0.75 });
      return list;
    },
  },
  last: {
    step(w, dt, t) {
      const m = w.m;
      stepBridge(w, m, t, F.last.segments, 2);
      if (!m.onehit && t >= F.last.oneHit) {
        m.onehit = 1;
        w.mods.oneHit = true;
        emit(w, 'phase', { p: 'onehit', title: 'One hit wins' });
      }
    },
    done: (w) => field(w).filter((a) => !w.m.fallen.includes(a.slot) && (!a.out || a.alive)).length < 2,
    goals(w, a) {
      const list = [], t = (w.time - w.m.t0) / 1000, turn = (a.slot % 2 ? 1 : -1) * t * 0.4 + a.slot;
      for (const h of w.loose) if (Math.hypot(h.x - a.x, h.z - a.z) < 15) list.push({ k: 'grab', x: h.x, y: 0, z: h.z, id: h.id, w: 0.95 });
      list.push({ k: 'go', x: Math.cos(turn) * Math.max(4, 14 - t * 0.12), z: Math.sin(turn) * 2.6, r: 1.2, w: 0.3 });
      return list;
    },
  },
  king: {
    begin(w) {
      const h = w.map.hill;
      addZone(w, 'hill', h.x, h.y, h.z, 3.2, F.king.time, null, { on: 15 });
    },
    end: (w) => (w.zones = w.zones.filter((z) => z.k !== 'hill')),
    step(w) {
      const h = w.map.hill, m = w.m, top = w.archers.filter((a) => a.alive && !a.out && a.y > h.y - 0.6 && Math.abs(a.x - h.x) < h.w / 2 + 0.45 && Math.abs(a.z - h.z) < h.d / 2 + 0.45);
      let zone = w.zones.find((z) => z.k === 'hill');
      if (!zone) (zone = addZone(w, 'hill', h.x, h.y, h.z, 3.2, 1, null, { on: 15 })), (zone.until = m.ends);
      const on = top.length === 1 ? top[0].slot : 15;
      if (on !== m.on) (m.on = on), (m.growAt = Math.round(w.time + F.king.every * 1000));
      zone.on = on;
      if (on === 15 || w.time < m.growAt) return;
      m.growAt += F.king.every * 1000;
      reward(w, w.archers[on], 1, 'king');
    },
    goals(w, a) {
      const h = w.map.hill, list = [], up = a.y > h.y - 0.6, king = w.archers[w.m.on];
      for (const x of w.loose) if (Math.hypot(x.x - a.x, x.z - a.z) < 14) list.push({ k: 'grab', x: x.x, y: 0, z: x.z, id: x.id, w: up ? 0.45 : 0.85 });
      // Up there, or on the way there. A few stay below and shoot at whoever is on top.
      const brave = (a.slot + Math.floor(w.time / 15000)) % 3;
      list.push({ k: 'go', x: h.x, y: h.y, z: h.z, r: 1, w: up ? 1.05 : king && king !== a && brave === 0 ? 0.35 : 0.72 });
      return list;
    },
  },
  rumble: {
    step(w, dt, t) {
      if (t > 50 && !w.m.last) (w.m.last = true), emit(w, 'lastcall', {});
    },
    goals(w, a) {
      const list = [];
      let top = null;
      for (const e of w.archers) if (e !== a && e.alive && !e.out && e.hats.length > (top?.hats.length ?? 2)) top = e;
      for (const h of w.loose) if (Math.hypot(h.x - a.x, h.z - a.z) < 20) list.push({ k: 'grab', x: h.x, y: h.y, z: h.z, id: h.id, w: 0.95 });
      if (top && top.hats.length > a.hats.length) list.push({ k: 'go', x: top.x, z: top.z, r: 8, w: 0.4 }); // everybody can see him over the walls
      return list;
    },
  },
};

// ---- targets of the fair ---------------------------------------------------------------------------------------------

/** A straw target or a turnip on a free socket: windows, roofs, and four places that turn with the fountain. */
function addSocket(w, k, seconds) {
  const list = [...w.map.sockets.map((p, i) => ({ ...p, i })), ...[0, 1, 2, 3].map((n) => ({ i: 100 + n, turn: (n * Math.PI) / 2, x: 0, y: 2.6, z: 0 }))];
  const free = list.filter((p) => !w.movers.some((m) => m.socket === p.i) && !(w.m.free?.[p.i] > w.time));
  if (!free.length) return;
  const p = w.rng.pick(free), c = w.map.centre;
  const m = addMover(w, k, null, p.x, p.y, p.z, { socket: p.i, turn: p.turn, until: w.time + seconds * 1000, yaw: Math.atan2(c.z - p.z, c.x - p.x), n: w.rng.int(0, 3), vx: 0, vz: 0 });
  flyTarget(w, m, 0);
}
function addPigeon(w) {
  const turn = w.rng.range(0, 6.28), off = w.rng.range(-8, 8), dx = Math.cos(turn), dz = Math.sin(turn), v = w.rng.range(5, 7.5);
  addMover(w, 'pigeon', null, -dx * 25 - dz * off, w.rng.range(6.5, 9), -dz * 21 + dx * off, { yaw: turn, vx: dx * v, vz: dz * v, y0: w.rng.range(6.5, 9), born: w.time, until: w.time + 8000 });
}
function addGoose(w, t) {
  addMover(w, 'goose', null, 0, 7.5, 0, { hp: 3, hpMax: 3, turn: w.rng.range(0, 6.28), way: w.rng.sign(), until: w.time + Math.min(18, F.fair.time - t) * 1000, vx: 0, vz: 0 });
}
function flyTarget(w, m, dt) {
  if (w.time >= m.until) {
    m.gone = true;
    return;
  }
  const age = (w.time - m.born) / 1000, x = m.x, z = m.z;
  if (m.socket >= 100) {
    const turn = m.turn + (w.time / 1000) * TURN;
    (m.x = Math.cos(turn) * 2.2), (m.z = Math.sin(turn) * 2.2), (m.yaw = turn);
  } else if (m.k === 'pigeon') {
    m.x += m.vx * dt;
    m.z += m.vz * dt;
    m.y = m.y0 + Math.sin(age * 2.4) * 0.8;
  } else if (m.k === 'goose') {
    // A big proud circle, up and away at the end.
    const turn = m.turn + age * 0.52 * m.way, r = 11, left = (m.until - w.time) / 1000;
    (m.x = Math.cos(turn) * r), (m.z = Math.sin(turn) * r * 0.85), (m.y = 7 + Math.sin(age * 1.3) + (left < 2 ? (2 - left) * 5 : 0));
    m.yaw = turn + (Math.PI / 2) * m.way;
  }
  if (dt && m.k !== 'pigeon') (m.vx = (m.x - x) / dt), (m.vz = (m.z - z) / dt);
}
/** Somebody hit a target. The goose needs three hits and pays only the last one. */
function paid(w, m, by) {
  by.c.hits++;
  if (m.k === 'goose' && --m.hp > 0) {
    emit(w, 'blast', { x: r2(m.x), y: r2(m.y), z: r2(m.z), r: 1, k: 'feathers', i: by.slot });
    return;
  }
  m.gone = true;
  if (m.socket !== undefined) (w.m.free ??= {})[m.socket] = Math.round(w.time + 900);
  emit(w, 'blast', { x: r2(m.x), y: r2(m.y), z: r2(m.z), r: 1, k: m.k, i: by.slot });
  const pay = F.fair.pay[m.k] ?? 1;
  if (pay > 0) return reward(w, by, pay, m.k);
  const off = by.hats.splice(Math.max(0, by.hats.length + pay));
  loseHats(w, off);
  if (off.length) emit(w, 'pop', { i: by.slot, by: -1, n: off.length, left: by.hats.length, why: 'turnip' });
  emit(w, 'score', { i: by.slot, n: pay, why: 'turnip' });
}
export { CFG };
