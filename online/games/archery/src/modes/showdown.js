// Showdown: no return within a round. Both sides own three hats and wear them, every round is about some of them, a bald side has lost.
// The ground gets smaller (falling Aqueduct, Arrow Rain on Sun Court), from 0:45 one hit wins, at 1:00 the round is a draw.
// Rival Road is the same with one rival, see road.js.
import { CFG } from '../config.js';
import { HAT_INDEX } from '../data/hats.js';
import { HERO, HERO_IDS } from '../data/heroes.js';
import { HECKLE, SHOWDOWN } from '../data/modes.js';
import { addZone } from '../sim/abilities.js';
import { inside } from '../sim/collide.js';
import { emit, heal, hurt } from '../sim/combat.js';
import { loseHats, makeHat } from '../sim/hats.js';
import { addArcher, freshField, spawn, strip } from '../sim/world.js';
import { autoLevel, castBots } from '../bots/cast.js';
import { heckle, sit, stepHecklers } from './hecklers.js';
import { lend, loadPickups, placePickups, savePickups, stepPickups } from './pickups.js';

const side = (w, team) => w.archers.filter((a) => !a.free && a.team === team);
const standing = (w, team) => side(w, team).filter((a) => a.alive && !a.out).length;
const defeats = (w, team) => side(w, team).reduce((n, a) => n + a.c.defeats, 0);

export const showdown = {
  id: 'showdown',
  rules: { teams: true, save: true, respawn: null, ownHat: false },
  start(w, opts = {}) {
    w.m = { phase: 'ready', ends: 0, round: 0, stake: 1, onehit: 0, won: -1, t0: 0, cutAt: 0, shake: 0, decide: 0, leave: {}, gifts: [], pool: [[], []], auto: !(opts.level > 0), fill: opts.level !== -1, road: opts.road ?? null };
    evenTeams(w);
    castBots(w);
    for (const t of [0, 1]) {
      const own = side(w, t);
      for (let i = 0; i < SHOWDOWN.hats; i++) if (own.length) w.m.pool[t].push([HAT_INDEX[own[i % own.length].hat] ?? 0, own[i % own.length].slot]);
    }
    nextRound(w);
  },
  step(w, dt) {
    const m = w.m;
    stepHecklers(w, dt);
    for (const slot in m.leave) {
      if (w.time < m.leave[slot]) continue;
      delete m.leave[slot];
      if (!w.archers[slot].alive) sit(w, w.archers[slot]);
    }
    if (m.phase === 'ready') {
      if (w.time >= m.ends) fight(w);
      return;
    }
    if (m.phase === 'after') {
      if (w.time >= m.ends && !w.result) afterRound(w);
      return;
    }
    stepPickups(w);
    const t = (w.time - m.t0) / 1000;
    if (w.map.segment) stepBridge(w, m, t, SHOWDOWN.segments, SHOWDOWN.warn);
    else if (w.map.rain) stepRain(w, t);
    if (!m.onehit && t >= SHOWDOWN.oneHit) {
      m.onehit = 1;
      w.mods.oneHit = true;
      emit(w, 'phase', { p: 'onehit', title: 'One hit wins' });
    }
    // Somebody is out: an arrow may still be in the air, both down at once is a draw.
    const left = [standing(w, 0), standing(w, 1)];
    if (!left[0] || !left[1]) {
      m.decide ||= w.time + 350;
      if (w.time >= m.decide) endRound(w, left[0] ? 0 : left[1] ? 1 : -1);
    } else if (t >= SHOWDOWN.time) endRound(w, -1);
  },
  onDefeat(w, a) {
    if (w.m.phase === 'fight') w.m.leave[a.slot] = Math.round(w.time + HECKLE.sit * 1000);
  },
  /** A hat from the floor is a bite to eat in this mode: 20 health, like a saved one. */
  onGrab: (w, a) => heal(w, a, CFG.HAT.SAVE_HEAL),
  onAction(w, a, name, d) {
    if (heckle(w, a, name, d)) return true;
    if (name !== 'shot' || w.m.phase === 'fight') return false;
    emit(w, 'refuse', { i: a.slot, n: d.n ?? 0 }); // arrows wait for the signal
    return true;
  },
  /** Somebody takes over a bot in the middle of a round: he goes on where the bot stood. */
  spawnPoint: (w, a) => (a.alive && !a.out ? { x: a.x, y: Math.max(0, a.y), z: a.z } : freeStart(w, a)),
  lateJoin: () => 'wait',
  status(w) {
    const m = w.m;
    return { phase: m.phase, ends: m.ends, round: m.round, of: SHOWDOWN.rounds, stake: m.stake, hats: m.pool.map((p) => p.length), alive: [standing(w, 0), standing(w, 1)], onehit: m.onehit, won: m.won, ...(m.road ? { road: m.road } : {}) };
  },
  goals(w, a) {
    const m = w.m, list = arena(w, a);
    for (const h of w.loose) {
      const d = Math.hypot(h.x - a.x, h.z - a.z);
      if (d < 12) list.push({ k: 'grab', x: h.x, y: h.y, z: h.z, id: h.id, w: a.hp < 81 ? 0.75 : 0.2 });
    }
    // Come out and fight: everybody circles the middle, the sides against each other, so they have to meet.
    const t = m.phase === 'fight' ? (w.time - m.t0) / 1000 : 0, turn = (a.team ? -1 : 1) * (t * 0.45 + a.slot * 0.5) + (a.team ? 0 : Math.PI), r = w.map.segment ? 3.4 : Math.max(6.5, 13 - t * 0.3);
    list.push({ k: 'go', x: w.map.centre.x + Math.cos(turn) * r, z: w.map.centre.z + Math.sin(turn) * (w.map.segment ? 2.6 : r), r: 1.2, w: 0.28 + Math.min(0.25, t * 0.01) });
    return list;
  },
  save: (w) => ({ ...w.m, pick: savePickups(w) }),
  load(w, { pick, ...m }) {
    w.m = m;
    loadPickups(w, pick, { pies: false });
    if (m.onehit) w.mods.oneHit = true;
    for (const a of w.archers) if (!a.free && !a.alive) (a.respawnAt = Infinity), m.phase === 'fight' && (a.out = true);
  },
};
export default showdown;

// ---- rounds ----------------------------------------------------------------------------------------------------------

function nextRound(w) {
  const m = w.m;
  if (m.round) freshField(w, { map: w.map.id });
  m.round++;
  Object.assign(m, { phase: 'ready', ends: Math.round(w.time + SHOWDOWN.intro * 1000), stake: 0, onehit: 0, cutAt: 0, shake: 0, decide: 0, leave: {} });
  m.stake = Math.min(SHOWDOWN.stake[m.round] ?? 99, Math.max(m.pool[0].length, m.pool[1].length));
  w.tomatoes = [];
  w.rules.damage = 1;
  if (m.round > 1) {
    evenTeams(w);
    castBots(w);
    if (m.auto) autoLevel(w, m.pool.map((p) => p.length), 2, 2);
  }
  placePickups(w, { pies: false });
  for (const t of [0, 1])
    side(w, t).forEach((a, i) => {
      strip(w, a);
      a.out = false;
      const list = w.map.spawns[t], at = list[(i + m.round - 1) % list.length];
      spawn(w, a, at, { safe: SHOWDOWN.intro, hats: m.pool[t].map(([k, o]) => makeHat(w, k, o)) });
      if (!m.gifts.includes(a.slot)) return;
      emit(w, 'take', { i: a.slot, k: 'crate', s: lend(w, a) }); // a present for the side that lost the round before
    });
  m.won = -1;
  emit(w, 'phase', { p: 'ready', n: m.round, title: 'Round ' + m.round, sub: m.round >= SHOWDOWN.rounds ? 'Everything at stake' : m.stake + (m.stake > 1 ? ' hats' : ' hat') + ' at stake' });
}
function fight(w) {
  const m = w.m;
  m.phase = 'fight';
  m.t0 = Math.round(w.time);
  m.ends = Math.round(w.time + SHOWDOWN.time * 1000);
  emit(w, 'phase', { p: 'fight', title: 'Fight!' });
}
function endRound(w, team) {
  const m = w.m;
  Object.assign(m, { phase: 'after', ends: Math.round(w.time + SHOWDOWN.pause * 1000), won: team, shake: 0, gifts: [] });
  w.rules.damage = 0;
  w.mods.oneHit = false;
  w.zones = w.zones.filter((z) => z.k !== 'rain');
  if (team >= 0) {
    const from = m.pool[1 - team], off = from.splice(-Math.min(m.stake, from.length));
    m.pool[team].push(...off);
    m.gifts = side(w, 1 - team).map((a) => a.slot);
    // The hats jump onto the heads of the winners at once.
    for (const a of side(w, team)) {
      if (!a.alive || a.out) continue;
      for (const [k, o] of off) {
        const h = makeHat(w, k, o);
        a.hats.push(h);
        emit(w, 'grab', { i: a.slot, k, o, id: h.id, n: a.hats.length });
      }
      a.c.tallest = Math.max(a.c.tallest, a.hats.length);
    }
    emit(w, 'score', { t: team, n: m.pool[team].length, why: 'round' });
  }
  emit(w, 'phase', { p: 'after', t: team, n: m.round });
}
function afterRound(w) {
  const m = w.m, [blue, red] = m.pool.map((p) => p.length), top = blue === red ? -1 : blue > red ? 0 : 1;
  if (!blue || !red) return finish(w, top, 'bald');
  if (m.round < SHOWDOWN.rounds) return nextRound(w);
  if (top >= 0) return finish(w, top, 'hats');
  const d = [defeats(w, 0), defeats(w, 1)];
  finish(w, d[0] === d[1] ? -1 : d[0] > d[1] ? 0 : 1, d[0] === d[1] ? 'draw' : 'defeats');
}
function finish(w, team, why) {
  emit(w, 'over', { win: team, why });
  w.result = { win: team, why, score: w.m.pool.map((p) => p.length) };
}
/** Guests who waited on the wall may leave a side short: a bot fills the place, and goes again when it is one too many. */
function evenTeams(w) {
  for (let guard = 0; guard < 8; guard++) {
    const n = [side(w, 0).length, side(w, 1).length], small = n[0] < n[1] ? 0 : 1, big = 1 - small;
    if (n[big] - n[small] < 1) return;
    const extra = side(w, big).find((a) => !a.person && !a.seat && a.filler);
    if (extra) {
      strip(w, extra);
      Object.assign(extra, { free: true, out: true, alive: false, seat: null });
      continue;
    }
    if (!w.m.fill) return;
    const hero = w.rng.pick(HERO_IDS), old = w.archers.find((a) => a.free);
    if (!old && w.archers.length >= 8) return;
    const a = addArcher(w, { name: HERO[hero].name, team: small, hero, level: side(w, small).find((x) => !x.person)?.level ?? 2 });
    a.filler = true;
    if (old) {
      w.archers.pop();
      Object.assign(a, { slot: old.slot, ep: old.ep });
      w.archers[old.slot] = a;
    }
  }
}
function freeStart(w, a) {
  const list = w.map.spawns[a.team ?? 0].filter((p) => inside(w.map, w.cut, p.x, p.z, 0.5));
  return list[a.slot % (list.length || 1)] ?? w.map.crates[0] ?? w.map.centre;
}

// ---- ground that gets smaller, also used by the Festival ---------------------------------------------------------------

/** Pairs of Aqueduct segments shake for `warn` seconds and fall at the given times. m.cutAt, m.shake: state in the mode. */
export function stepBridge(w, m, t, times, warn) {
  const next = times[m.cutAt];
  if (next === undefined) return;
  if (!m.shake && t >= next - warn) {
    m.shake = m.cutAt + 1;
    emit(w, 'segment', { n: m.shake, on: 1 });
  } else if (m.shake && t >= next) {
    m.cutAt++;
    w.cut = m.cutAt;
    m.shake = 0;
    emit(w, 'segment', { n: m.cutAt, on: 2 });
    // Whatever lay there is gone.
    const lost = w.loose.filter((h) => !inside(w.map, w.cut, h.x, h.z));
    if (lost.length) (w.loose = w.loose.filter((h) => !lost.includes(h))), loseHats(w, lost);
  }
}
/** Arrow Rain: [from, until, radius at the start, radius at the end] in seconds of the round. */
function rainAt(w, t) {
  const [a, b] = SHOWDOWN.rain, d = SHOWDOWN.rainTime, [r0, r1, r2] = w.map.rain.r;
  return t < a - 4 ? null : t < a + d ? [a, a + d, r0, r1] : t < b ? [a + d, b, r1, r1] : t < b + d ? [b, b + d, r1, r2] : [b + d, SHOWDOWN.time + 5, r2, r2];
}
const radius = ([from, until, r, to], t) => (t <= from ? r : t >= until ? to : r + ((to - r) * (t - from)) / (until - from));
function stepRain(w, t) {
  const now = rainAt(w, t), { x, z } = w.map.rain;
  if (!now) return;
  const from = Math.round(w.m.t0 + now[0] * 1000);
  if (!w.zones.some((q) => q.k === 'rain' && q.from === from)) {
    w.zones = w.zones.filter((q) => q.k !== 'rain');
    const zone = addZone(w, 'rain', x, 0, z, now[2], 1, null, { r2: now[3] });
    zone.from = from;
    zone.until = Math.round(w.m.t0 + now[1] * 1000);
  }
  if (t < now[0]) return;
  const r = radius(now, t), every = 0.4;
  if (Math.floor(t / every) === Math.floor((t - 1 / CFG.TICK) / every)) return;
  for (const a of w.archers) if (a.alive && !a.out && Math.hypot(a.x - x, a.z - z) > r) hurt(w, a, SHOWDOWN.rainDamage * every, { kind: 'rain', oy: 2 });
}
/** Goals that keep bots on safe ground. */
export function arena(w, a) {
  const list = [];
  if (w.map.rain && w.m.phase === 'fight' && w.mode.id !== 'festival') {
    const now = rainAt(w, (w.time - w.m.t0) / 1000 + 2.5), { x, z } = w.map.rain;
    if (now && Math.hypot(a.x - x, a.z - z) > radius(now, (w.time - w.m.t0) / 1000 + 2.5) - 1) list.push({ k: 'go', x, z, r: 4, w: 2 });
  }
  return list;
}
