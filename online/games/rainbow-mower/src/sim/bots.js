// Bots and the autopilot. They only produce what a player could: a stick, BOOST and ITEM. OWNER: core.
// A bot follows one goal at a time (m.brain.goal). plan() gives every idea a value in "tufts per second" and takes the best one,
// personality (BOTS) scales the values, skill (SKILLS) decides reaction, aim, pace and which rings it dares to draw.
import { TURF, LOOP, PACK, RUMBLE, RAM, BOOST } from '../tune.js';
import { BOTS, SKILLS, MOWERS, ITEMS, BALE_GOLD } from '../content.js';
import { distAt, onRug } from './arenas.js';
import { GOLDEN, WILD, MOWN } from './lawn.js';
import { wrap } from './drive.js';
import { boost, call, flying, honk, live, packSize, rivals } from './world.js';
import { ranking, useItem } from './items.js';
import { theGoose } from './goose.js';

const TAU = Math.PI * 2, STILL = { x: 0, z: 0 }, SEES = 26, MERCY = 30;
const WHO = Object.fromEntries(BOTS.map((b) => [b.id, b]));
/** Drives for a person who is away: mows and sells, starts no fights and saves their item. */
const PILOT = { id: 'auto', loop: 0.35, ram: 0, item: 0, sell: 0.8 };
const LADDER = ['sprout', 'gardener', 'pro'].map((k) => SKILLS[k]);
const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const towards = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);

/** opts.skill: an id of SKILLS, or a number from 0 (Sprout) to 2 (Pro) with everything in between. */
export function skillOf(w) {
  const s = w.opts.skill;
  if (typeof s !== 'number') return SKILLS[s] ?? SKILLS.gardener;
  const k = Math.min(1.999, Math.max(0, s)), a = LADDER[Math.floor(k)], b = LADDER[Math.floor(k) + 1], f = k % 1, mix = (key) => a[key] + (b[key] - a[key]) * f;
  return (w.skillMix ??= { react: mix('react'), aim: mix('aim'), pace: mix('pace'), loops: Math.round(mix('loops')) });
}

/** @returns {{x:number, z:number}} stick */
export function think(w, m, dt) {
  const own = call(w, 'think', m, dt);
  if (own) return own;
  const b = m.brain, who = WHO[m.bot] ?? PILOT, skill = skillOf(w);
  if (quirk(w, m, b, who)) return (b.rest = w.t), STILL;
  unstick(w, m, b);
  const act = w.t >= (b.actAt ?? 0);
  if (act) (b.actAt = w.t + skill.react * w.rng.range(0.7, 1.3)), notice(w, m, b, who, skill);
  if (!b.goal || w.t >= b.until || done(w, m, b, b.goal)) plan(w, m, b, who, skill);
  if (act) {
    fight(w, m, b, who, skill);
    if (m.item) spend(w, m, b, who);
  }
  if (b.tootAt && w.t >= b.tootAt) (b.tootAt = 0), boost(w, m);
  return drive(w, m, b, who, skill);
}

/** Habits everybody can learn and use against them. @returns {boolean} stands still */
function quirk(w, m, b, who) {
  const goose = theGoose(w)?.by === m.slot;
  if (who.id === 'dot' && !goose) {
    b.napAt ??= w.t + w.rng.range(9, 15);
    if (w.t > b.napAt + 2) b.napAt = w.t + 13;
    if (w.t > b.napAt) return true;
  }
  if (who.id === 'nigel' && w.t > (b.freeze ?? -9) + 3 && w.honks.some((h) => h.slot !== m.slot && w.t - h.t < 0.25 && far(h, m) < 10)) b.freeze = w.t + 1;
  return w.t < (b.freeze ?? -9) || w.t < (b.dizzy ?? -9);
}
/** Less than a metre in two seconds without a reason: turn to where there is room. */
function unstick(w, m, b) {
  const p = (b.spot ??= { x: m.x, z: m.z, t: w.t });
  if (w.t - p.t < 2) return;
  const lazy = m.sell || w.t - (b.rest ?? -9) < 2.2 || (b.goal?.kind === 'gold' && !w.m.gold?.grown);
  if (!lazy && far(p, m) < 1) {
    b.stuck = (b.stuck ?? 0) + 1;
    let best = 0, yaw = m.yaw + Math.PI;
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU + w.rng.range(0, 0.5), free = room(w, m, a, 9);
      if (free > best) (best = free), (yaw = a);
    }
    b.goal = { kind: 'turn', x: m.x + Math.sin(yaw) * best, z: m.z + Math.cos(yaw) * best };
    b.until = w.t + 1.3;
  }
  Object.assign(p, { x: m.x, z: m.z, t: w.t });
}
/** Metres of free way in a direction. */
function room(w, m, yaw, most) {
  for (let r = 1; r <= most; r++) if (distAt(w.arena, m.x + Math.sin(yaw) * r, m.z + Math.cos(yaw) * r) < 0.8) return r - 1;
  return most;
}

// ---- goals ----------------------------------------------------------------------------------------------------------

function done(w, m, b, g) {
  if (g.victim !== undefined) {
    const o = w.mowers[g.victim];
    if (!o || flying(o) || (g.kind === 'hunt' && (o.safe > 0 || o.pack.length < 2))) return true;
    if (g.kind === 'pass') return theGoose(w)?.by !== m.slot;
    return false;
  }
  if (g.kind === 'sell') return !m.pack.length || !!m.brain.closed;
  if (g.kind === 'item') return m.item > 0 || !w.bubbles[g.spot] || far(m, g) < 1;
  if (g.kind === 'gold' && w.gold && !w.m.gold?.grown) return false; // wait for it to grow
  if (far(m, g) > (g.kind === 'loop' ? 1.5 : 1.2)) return false;
  if (!g.path?.length) return true;
  Object.assign(g, g.path.shift());
  return false;
}
/** What may not wait for the next plan. */
function notice(w, m, b, who, skill) {
  const g = b.goal, kind = g?.kind;
  if (theGoose(w)?.by === m.slot && theGoose(w).state < 2) return void (kind !== 'pass' && (b.goal = null));
  if (kind === 'loop' || kind === 'hunt' || kind === 'pass' || kind === 'turn') return;
  if (kind !== 'sell' && m.load >= sellAt(who, skill) && w.len - w.t > 14) b.goal = null;
  if (kind === 'mow' && w.gold && w.gold !== b.gold) (b.gold = w.gold), w.rng.chance(0.75) && (b.goal = null);
}
const sellAt = (who, skill) => (who.sell >= 1 ? 0.99 : Math.min(0.95, Math.max(0.5, who.sell + (skill.loops === 0 ? 0.1 : skill.loops === 2 ? -0.08 : 0))));
/** At most one bot goes for the same person, and nobody in their first seconds. */
export function fair(w, m, o) {
  if (!o.seat) return true;
  return w.t - o.since > MERCY && !w.mowers.some((q) => q && q !== m && q.auto && q.brain.goal?.victim === o.slot && q.brain.goal.kind === 'hunt');
}
/** A fence in the middle: goals on the other side have to wait. */
function reachable(w, m, x) {
  const fence = w.arena.props.find((p) => p.kind === 'picket');
  return !fence?.solid || Math.sign(x - fence.x) === Math.sign(m.x - fence.x);
}

function plan(w, m, b, who, skill) {
  const versus = w.mode !== 'lobby' && w.mode !== 'garden', left = w.mode === 'lobby' ? 99 : w.len - w.t, full = m.pack.length >= packSize(w, m), options = [];
  const add = (kind, value, x, z, more) => value > 0 && reachable(w, m, x) && options.push({ kind, value: value * w.rng.range(0.85, 1.15), x, z, ...more });
  const time = (d) => d / 7;
  const g = theGoose(w);
  if (g && g.by === m.slot && g.state < 2) {
    const o = live(w).filter((q) => rivals(m, q) && !flying(q) && !(g.last === q.slot && w.t - g.lastAt < 2)).sort((p, q) => far(p, m) - far(q, m))[0];
    if (o) add('pass', 9999, o.x, o.z, { victim: o.slot });
  }
  // The stall
  if (w.mode !== 'lobby' && m.pack.length && left > 6) {
    const s = w.arena.stalls.filter((q) => (q.team < 0 || q.team === m.team) && reachable(w, m, q.x + Math.sign(m.x) * 0.1)).sort((p, q) => far(p, m) / p.pay - far(q, m) / q.pay)[0];
    const value = !s ? 0 : m.load >= sellAt(who, skill) ? 600 : m.load > 0.5 && who.sell < 1 && far(s, m) < 9 ? 130 : 0;
    if (s) add('sell', left < 16 ? value / 6 : value, s.x + w.rng.range(-1.4, 1.4), s.z + w.rng.range(-0.8, 0.8));
  }
  if (versus) {
    if (w.gold && !full) {
      const p = goldSpot(w, m), wait = Math.max(0, (w.m.gold?.at ?? 0) - w.t), n = w.m.gold?.grown ? w.lawn.count[GOLDEN] : 200;
      if (p && wait < 7) add('gold', (Math.min(n, 130) * 5) / (Math.max(time(far(m, p)), wait) + 1.6), p.x, p.z);
    }
    if (!m.item && who.item) w.arena.spots.forEach((s, spot) => w.bubbles[spot] && far(s, m) < SEES && add('item', (who.item * 110) / (time(far(s, m)) + 0.7), s.x, s.z, { spot }));
    if (!full)
      for (const l of w.loose) {
        const d = far(l, m);
        if (d < 14 && w.t - l.at < PACK.vanish - 2) add('hay', (w.loose.reduce((n, q) => n + (far(q, l) < 2.5 ? (q.value === BALE_GOLD ? 120 : 45) : 0), 0)) / (time(d) + 0.6), l.x, l.z);
      }
    for (const e of w.movers) if (e.kind === 'egg' && !full) add('hay', 330 / (time(far(e, m)) + 0.6), e.x, e.z);
  }
  // Somebody else's tower
  if (who.ram && w.mode !== 'garden' && (m.charges || m.frenzy > 0))
    for (const o of live(w)) {
      const d = far(o, m);
      if (!rivals(m, o) || d > SEES || o.safe > 0 || o.frenzy > 0 || flying(o) || o.pack.length < 5 || !fair(w, m, o)) continue;
      const bales = o.pack.length * 0.4 * (m.revenge === o.slot ? 2 : 1) * (m.frenzy > 0 ? 2 : 1) * (w.mode === 'lobby' && !o.seat ? 2 : 1);
      add('hunt', (who.ram * bales * 24) / (d / 9 + 1.3), o.x, o.z, { victim: o.slot });
    }
  const line = stretch(w, m, who, !full);
  if (line) add('mow', line.value, line.x, line.z);
  if (skill.loops && who.loop && left > 8) {
    const o = ring(w, m, who, skill, !full);
    if (o) add('loop', o.value * (who.loop + (skill.loops === 2 ? 0.15 : 0)), o.path[0].x, o.path[0].z, { path: o.path.slice(1) });
  }
  const goal = options.sort((p, q) => q.value - p.value)[0];
  if (!goal) {
    const yaw = m.yaw + w.rng.range(-2, 2), r = room(w, m, yaw, 12);
    b.goal = { kind: 'mow', x: m.x + Math.sin(yaw) * r, z: m.z + Math.cos(yaw) * r };
    b.until = w.t + 1.2;
    return;
  }
  b.goal = goal;
  b.until = w.t + { mow: w.rng.range(1.2, 2.5), loop: 11, hunt: 3.4, sell: 9, gold: 3, item: 5, hay: 2.2, pass: 1 }[goal.kind];
}
/** Golden grass that is still standing, or the middle of the announced patch. */
function goldSpot(w, m) {
  const { x, z, r } = w.gold;
  if (!w.m.gold?.grown) return { x: x + w.rng.range(-2, 2), z: z + w.rng.range(-2, 2) };
  let best = null;
  for (let k = 0; k < 26; k++) {
    const a = w.rng.range(0, TAU), d = Math.sqrt(w.rng()) * r, p = { x: x + Math.sin(a) * d, z: z + Math.cos(a) * d }, i = w.lawn.index(p.x, p.z);
    if (i >= 0 && w.lawn.own[i] === GOLDEN && far(p, m) > 1.6 && (!best || far(p, m) < far(best, m))) best = p;
  }
  return best;
}
/** What one tuft is worth to m: land, a bit more when it still pays, nothing when it is ours or safe. */
function worth(w, m, x, z, pays) {
  const { lawn } = w, i = lawn.index(x, z);
  if (i < 0 || !w.arena.grass[i]) return 0;
  const own = lawn.own[i];
  if (own === (w.mode === 'garden' ? MOWN : m.value) || (lawn.home[i] && lawn.home[i] !== m.value)) return 0;
  if (own === GOLDEN) return pays ? 5 : 1;
  return pays && (own === WILD || w.t - lawn.at[i] > TURF.regrow) ? 1.4 : 1;
}
/** The straight line with the most foreign grass per second. */
function stretch(w, m, who, pays) {
  const straight = who.id === 'nigel', n = straight ? 4 : 18, turn = straight ? 0 : w.rng.range(0, TAU / n), lanes = m.width > 3.6 ? [-0.38, -0.13, 0.13, 0.38] : [-0.34, 0, 0.34];
  let best = null;
  for (let k = 0; k < n; k++) {
    const yaw = turn + (k / n) * TAU, sx = Math.sin(yaw), sz = Math.cos(yaw);
    let gain = 0, time = 0.2 + Math.abs(wrap(yaw - m.yaw)) / 5;
    for (let r = 1.8; r < SEES - 2; r += 1.2) {
      const x = m.x + sx * r, z = m.z + sz * r;
      if (distAt(w.arena, x, z) < 0.9) break;
      let c = 0;
      for (const l of lanes) c += worth(w, m, x + sz * l * m.width, z - sx * l * m.width, pays);
      gain += (c / lanes.length) * m.width * 1.2 * 4;
      time += 1.2 / 7;
      const value = gain / time;
      if (r > 4 && (!best || value > best.value)) best = { x, z, value };
    }
  }
  return best;
}
/** A ring that starts along our way. Its value counts the grass under the saw and everything inside. */
function ring(w, m, who, skill, pays) {
  const [low, high] = who.id === 'lou' ? [5, 9.5] : skill.loops === 2 ? [5, 9.5] : [4, 7.2], cap = (w.few ? LOOP.few.cap : LOOP.cap) * w.arena.mowable;
  let best = null;
  for (let c = 0; c < 12; c++) {
    const r = w.rng.range(low, high), side = w.rng.sign(), h = m.yaw + (side * Math.PI) / 2 + w.rng.range(-0.6, 0.6), ox = m.x + Math.sin(h) * r, oz = m.z + Math.cos(h) * r, path = [];
    // From the middle we stand at angle h + PI. Forward along our heading is against `side`.
    for (let k = 1; k <= 11 && path; k++) {
      const a = h + Math.PI + side * (k / 10) * TAU, x = ox + Math.sin(a) * r, z = oz + Math.cos(a) * r;
      if (distAt(w.arena, x, z) < 1 || !reachable(w, m, x)) break;
      path.push({ x, z });
    }
    if (path.length < 11) continue;
    let inside = 0, edge = 0;
    for (let k = 0; k < 24; k++) {
      const a = w.rng.range(0, TAU), d = Math.sqrt(w.rng()) * (r - m.width / 2), e = (k / 24) * TAU;
      inside += Math.min(1.2, worth(w, m, ox + Math.sin(a) * d, oz + Math.cos(a) * d, false));
      edge += worth(w, m, ox + Math.sin(e) * r, oz + Math.cos(e) * r, pays);
    }
    const area = Math.min(cap, (inside / 24) * Math.PI * (r - m.width / 2) ** 2 * 4), value = (area * 0.8 + (edge / 24) * TAU * r * m.width * 4) / ((TAU * r * 1.12) / 6.8);
    if (!best || value > best.value) best = { value, path };
  }
  return best;
}

// ---- hands ----------------------------------------------------------------------------------------------------------

const REACH = { dash: 7.5, double: 4.8, bulldoze: 9.5, headbutt: 6, hop: 8.4, throw: 9.2 };
function fight(w, m, b, who, skill) {
  if (w.t < BOOST.rocket) return void (!m.rocket && !b.slept && ((b.slept = true), w.rng.chance(skill.loops * 0.3)) && boost(w, m));
  if (!m.charges || m.dash > 0 || b.tootAt || w.mode === 'garden') return;
  const g = b.goal, kind = MOWERS[m.type].boost.kind, speed = MOWERS[m.type].boost.speed ?? 20;
  for (const o of live(w)) {
    const wanted = g?.victim === o.slot;
    if (!rivals(m, o) || flying(o) || o.frenzy > 0 || (o.safe > 0 && g?.kind !== 'pass') || (!wanted && (!who.ram || o.pack.length < 4 || g?.kind === 'loop'))) continue;
    const d = far(o, m), t = d / speed, aim = { x: o.x + Math.sin(o.yaw) * o.v * t, z: o.z + Math.cos(o.yaw) * o.v * t };
    if (d > REACH[kind] || (kind === 'hop' && d < 5) || Math.abs(wrap(towards(m, aim) - m.yaw)) > 0.2 + skill.aim) continue;
    if (!wanted && (!fair(w, m, o) || !w.rng.chance(who.ram * 0.22 * skill.react))) continue;
    if (g?.kind === 'pass') return boost(w, m);
    b.goal = { kind: 'hunt', victim: o.slot, x: o.x, z: o.z };
    b.until = w.t + 1.5;
    b.hits = m.stat.rams;
    // Betty toots first. Whoever gets out of the way sees her spin at the fence.
    if (who.id === 'betty') return void (honk(w, m), (b.tootAt = w.t + 0.6));
    return boost(w, m);
  }
  // Nobody to hit: use it on a long straight way.
  if (g && kind !== 'throw' && g.kind !== 'loop' && far(m, g) > 9 && Math.abs(wrap(towards(m, g) - m.yaw)) < 0.15 && w.rng.chance(who.id === 'zippy' ? 0.16 : g.kind === 'sell' || g.kind === 'gold' || g.kind === 'pass' ? 0.12 : 0.015)) boost(w, m);
  else if (kind === 'throw' && g?.kind === 'mow' && m.charges && w.rng.chance(0.05)) boost(w, m);
}
function spend(w, m, b, who) {
  if (b.item !== m.item) (b.item = m.item), (b.itemAt = w.t);
  if (!who.item) return;
  const held = w.t - b.itemAt, id = ITEMS[m.item - 1].id, g = b.goal?.kind, foes = live(w).filter((o) => rivals(m, o) && !flying(o));
  const spot = { x: m.x + Math.sin(m.yaw) * 6, z: m.z + Math.cos(m.yaw) * 6 };
  const foreign = () => {
    let n = 0;
    for (let k = 0; k < 12; k++) n += worth(w, m, spot.x + Math.sin(k * 2.4) * (k / 3.2), spot.z + Math.cos(k * 2.4) * (k / 3.2), false) > 0;
    return n / 12;
  };
  const want = {
    boom: () => foes.some((o) => o.safe <= 0 && far(o, spot) < 3.6 && fair(w, m, o)) || (held > 5 && foreign() > 0.8),
    turbo: () => g === 'sell' || g === 'gold' || g === 'hunt' || g === 'pass',
    mega: () => (g === 'mow' || g === 'loop' || g === 'gold') && m.load < 0.7,
    double: () => m.load >= 0.7 && g === 'sell',
    cash: () => m.load >= 0.85,
    mole: () => foes.some((o) => far(o, m) < 9 && Math.cos(towards(m, o) - m.yaw) < -0.3),
    magnet: () => w.loose.filter((l) => far(l, m) < 7).length >= 3 || foes.some((o) => o.pack.length > 5 && far(o, m) < 4),
    overgrow: () => !!w.lawn.own[Math.max(0, w.lawn.index(spot.x, spot.z))] && foreign() > 0.7,
    goose: () => ranking(w)[0] !== m,
  }[id];
  if (held < 0.4) return;
  // Captain Oops never waits. The others wait for a good moment, but not forever.
  if (who.id === 'oops' ? id !== 'cash' || m.pack.length > 1 : want() || held > 14) useItem(w, m);
}

/** From the goal to the stick: where to look, what stands in the way, how fast. */
function drive(w, m, b, who, skill) {
  const g = b.goal;
  let aim = g;
  if (g.victim !== undefined) {
    const o = w.mowers[g.victim], t = Math.min(1, far(o, m) / 12);
    aim = { x: o.x + Math.sin(o.yaw) * o.v * t, z: o.z + Math.cos(o.yaw) * o.v * t };
  }
  const left = far(m, aim), dizzy = skill.aim * (g.kind === 'loop' || g.kind === 'sell' ? 0.4 : 1) * Math.sin(w.t * 1.7 + m.slot * 2.3) * Math.min(1, left / 5);
  // Betty misses: into the fence, stars for a second.
  if (who.id === 'betty' && m.hit > 5 && w.t - (m.lastDash ?? -9) < 0.9 && b.hits === m.stat.rams) b.dizzy = w.t + 1;
  const stall = g.kind === 'sell' && w.arena.stalls.some((s) => onRug(s, m.x, m.z));
  const yaw = steer(w, m, towards(m, aim) + dizzy, left, who.id === 'zippy' ? 1.6 : 4);
  const gas = stall ? Math.min(0.5, left * 0.4) : g.kind === 'gold' && !w.m.gold?.grown && left < 3 ? 0.35 : skill.pace;
  return { x: Math.sin(yaw) * gas, z: Math.cos(yaw) * gas };
}
/** The heading closest to the wanted one with free ground ahead. Also for bots of other modes. sight: metres it looks ahead */
export function steer(w, m, want, left = 99, sight = 4) {
  const side = m.brain.side ?? 1, reach = Math.min(sight, left), victim = m.brain.goal?.victim;
  // Other mowers are in the way as well, unless we want to hit them.
  const others = live(w).filter((o) => o !== m && o.slot !== victim && !flying(o) && far(o, m) < 3.2);
  let best = want, cost = 1e9, way = 0;
  for (let k = 0; k <= 8 && cost > 0.01; k++)
    for (const s of k ? [side, -side] : [0]) {
      const yaw = want + s * k * 0.36, sx = Math.sin(yaw), sz = Math.cos(yaw);
      let free = reach;
      for (let r = 0.8; r <= reach; r += 0.8)
        if (distAt(w.arena, m.x + sx * r, m.z + sz * r) < 0.72) {
          free = r - 0.8;
          break;
        }
      let c = k * 0.36 * (s === side || !k ? 1 : 1.35) + (reach - free) * 1.1;
      for (const o of others) if (Math.cos(towards(m, o) - yaw) > 0.8) c += (3.4 - far(o, m)) * 0.7;
      if (c < cost) (cost = c), (best = yaw), (way = s);
    }
  if (way) m.brain.side = way;
  return best;
}
/** For modes: the stick that brings m to a point, around obstacles. */
export function stickTo(w, m, x, z, gas = 1) {
  const left = Math.hypot(x - m.x, z - m.z), yaw = steer(w, m, Math.atan2(x - m.x, z - m.z), left);
  return { x: Math.sin(yaw) * gas, z: Math.cos(yaw) * gas };
}
void [RUMBLE, RAM];
