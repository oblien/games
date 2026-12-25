// Heroes, fighters and recruits: walking, fighting, flying, falling asleep and waking up. Movement and fighting are the original rules.
import { DT, clamp, cool, dist, vec } from './math.js';
import { BUILDINGS, HEROES, RULES, UNITS } from './data.js';
import { STONES, WATER, ashore, bank, dryUp, route, wet } from './maps.js';
import { damage } from './straw.js';
import { carryHome, drop, tugger } from './sheep.js';
import { power as strengthOf, tempo } from './forts.js';
import { afterHit } from './bonds.js';
import { buzz, hitTax, joinParty } from './pranks.js';

/**
 * @typedef {object} Unit fields shared by every person and straw man, the view animates from them
 * @property {number} id @property {number} x @property {number} y @property {number} hp @property {number} max
 * @property {number} swing 0.405 -> 0 while hitting, the hit lands at 0.255 @property {number} hurt @property {number} rest
 * @property {number} run 0..1 how much it runs right now @property {number} stride distance walked @property {number} faceX @property {number} faceY @property {boolean} fighting
 * Friends also have: role 'hero' | 'ally' | 'reserve', side, slot (owner, -1 none), pad (Company, -1 none), place, home {x,y}, foe (a Unit, the Tax Collector or null),
 * level, expires (battle seconds, Infinity), ready (seconds when he gets up), moving, air {fx,fy,tx,ty,t,time,daze}|null while flying, dazed (seconds), big (seconds of Big Pot).
 * Heroes: hero (index in HEROES), way ({x,y}[] points before home), post {x,y} (last place on his own land he was sent to, he goes back there by himself), wake 0..1,
 * rush (seconds of Rally), song (seconds), bees (seconds), swarm (true: may pass the bees on), costume, swim, slow (seconds a Belfry slows him), dance (seconds at a wedding),
 * away (while asleep: 0 at home, 1 abroad, 2 thrown home, then lying in the hay at his gate).
 */
export function makeUnit(id, p, hp) {
  return { id, x: p.x, y: p.y, hp, max: hp, swing: 0, hurt: 0, rest: 0, run: 0, stride: 0, faceX: 1, faceY: 0, fighting: false };
}
/** Timers of one unit. True on the step where the hit of a swing lands. */
export function tickUnit(u) {
  const before = u.swing;
  if (u.rest > 0) u.rest = Math.max(0, u.rest - DT);
  if (before > 0) u.swing = Math.max(0, before - DT);
  if (u.hurt > 0) u.hurt = Math.max(0, u.hurt - DT);
  u.run *= 0.7659283383646487;
  u.fighting = false;
  return before > 0.255 && u.swing <= 0.255;
}
export function face(u, p) {
  const d = dist(p, u);
  if (d < 0.1) return;
  u.faceX = (p.x - u.x) / d;
  u.faceY = (p.y - u.y) / d;
}
export function walk(u, p) {
  const d = dist(u, p);
  if (!d) return;
  face(u, p);
  u.stride += d;
  u.x = p.x;
  u.y = p.y;
  u.run = 1;
}
/** One step of a friend to (x, y). Never into the river: he slides along the bank until he finds the bridge */
export function stepTo(b, u, x, y) {
  const ox = u.x, oy = u.y;
  u.x = x;
  u.y = y;
  if (b.field.crossings) dryUp(b.field, u);
  const dx = u.x - ox, dy = u.y - oy, d = Math.sqrt(dx * dx + dy * dy);
  if (!d) return;
  if (d >= 0.1) {
    u.faceX = dx / d;
    u.faceY = dy / d;
  }
  u.stride += d;
  u.run = 1;
}
/** ease: slow down before the end */
export function towards(b, u, p, speed, stop = 0, ease = true) {
  const dx = p.x - u.x, dy = p.y - u.y, d = Math.sqrt(dx * dx + dy * dy);
  if (d <= stop + 0.2) return;
  const k = Math.min(d - stop, speed * DT * (ease ? clamp((d - stop) / 19, 0.32, 1) : 1)) / d;
  stepTo(b, u, u.x + dx * k, u.y + dy * k);
}
/** Which way people look when they wait: at the straw */
const front = (b, side) => (b.duel && !side ? 1 : -1);

const friend = (b, role, p, home, hp, more) => {
  const f = { ...makeUnit(b.id(), p, hp), role, side: 0, slot: -1, pad: -1, place: 0, home: vec(home.x, home.y), foe: null, level: 1, expires: Infinity, ready: 0, moving: true, air: null, dazed: 0, big: 0, ...more };
  f.faceX = front(b, f.side);
  b.friends.push(f);
  return f;
};
export function heroHealth(b, hero) {
  const base = HEROES[hero].hp;
  return Math.round(b.duel ? base : (base * (250 + 42 * b.stage)) / 292);
}
/** What a hero has beyond a normal friend, everything at rest */
export const heroState = () => ({ way: [], wake: 0, rush: 0, song: 0, bees: 0, swarm: false, costume: 0, swim: 0, slow: 0, dance: 0, away: 0 });
export function addHero(b, slot) {
  const side = slot.side, road = b.field.roads[b.field.gates[side]], n = b.sides[side].size, d = road.length - 160 - 34 * slot.place, p = road.at(d, n > 1 ? (slot.place % 2 ? 14 : -14) : 0);
  slot.unit = friend(b, 'hero', p, p, heroHealth(b, slot.hero), { side, slot: slot.index, hero: slot.hero, post: vec(p.x, p.y), ...heroState(), moving: false });
}
/** Can this hero do something right now? Dazed heroes may be told where to go, they start when the stars are gone */
export const free = (u) => u.hp > 0 && !u.air && u.swim <= 0 && u.bees <= 0;
export const awake = (u) => free(u) && u.dazed <= 0;

/** Everything a hero can walk to. Roads attract the order, the river pushes it to a bridge or a bank. */
export function spot(b, p) {
  const f = b.field, q = vec(clamp(p.x, 24, f.width - 24), clamp(p.y, 24, f.height - 24));
  let best = 46, at = q;
  for (const r of f.roads) {
    const c = r.at(clamp(r.closest(q).d, 8, r.length - 30)), d = dist(c, q);
    if (d < best) {
      best = d;
      at = c;
    }
  }
  if (!wet(f, at)) return at;
  for (const c of f.crossings) if (Math.abs(at.y - c.y) < c.half + 24) return vec(at.x, clamp(at.y, c.y - c.half + 4, c.y + c.half - 4));
  return ashore(f, at);
}
/** Way points over the river: two bridges and the stepping stones */
export const crossing = (b, from, to) => route(b.field, from, to);
/** Send a hero somewhere. The errand (sheep) stays */
export function sendHero(b, slot, p) {
  const u = slot.unit;
  u.way = route(b.field, u, p);
  u.home = vec(p.x, p.y);
  u.foe = null;
  u.moving = true;
  u.swing = 0;
  u.dance = 0;
}
export function moveHero(b, slot, p) {
  const u = slot.unit;
  if (!free(u)) return false;
  u.song = 0;
  slot.errand = slot.lift = 0;
  const to = spot(b, p);
  if (b.land(to) === slot.side) u.post = vec(to.x, to.y);
  sendHero(b, slot, to);
  b.emit('order', u.home, 29, { slot: slot.index });
  return true;
}
export function heroSpeed(b, slot) {
  const u = slot.unit;
  let v = HEROES[slot.hero].speed;
  if (slot.carry && !b.perk(slot, 'shepherd')) v *= RULES.sheep.speed;
  if (u.rush > 0) v *= 1.35;
  if (u.slow > 0) v *= RULES.slowed;
  if (b.lastLight) v *= 1.25;
  return v;
}

/** Company: n fighters in two rows on the road around the flag */
export function formation(b, flag, place, count, side) {
  const r = b.onRoad(flag, side);
  return b.field.roads[r.road].at(r.d + (place - (count - 1) / 2) * 25, place % 2 ? 10 : -10);
}
export const companySize = (b, base) => (base.variant === 1 ? base.level + 1 : 0) + (base.guest === 1 ? 1 : 0);
export function fighterHealth(b, base) {
  const owner = b.slots[base.owner];
  return Math.round((75 + 31 * base.level) * (base.fork === 0 && base.level === 3 && base.variant === 1 ? 2 : 1) * (1 + RULES.rank.power * base.rank) * (b.perk(owner, 'kinship') ? 1.2 : 1));
}
/** Fill a Company up to its size, everybody fresh */
export function muster(b, base) {
  const n = companySize(b, base), hp = fighterHealth(b, base);
  for (let i = 0; i < n; i++) {
    const home = formation(b, base.flag, i, n, base.side), f = b.friends.find((x) => x.pad === base.index && x.place === i);
    if (f) Object.assign(f, { level: base.level, hp, max: hp, big: 0, ready: 0, home });
    else friend(b, 'ally', base, home, hp, { side: base.side, slot: base.owner, pad: base.index, place: i, level: base.level });
  }
}
/** Three recruits for 13 seconds */
function recruits(b, side, at, slot) {
  for (let i = 0; i < 3; i++) {
    const p = dryUp(b.field, vec(at.x - 30 + i * 20, at.y + 30));
    friend(b, 'reserve', p, formation(b, at, i, 3, side), Math.round((108 + b.stage * 14) * (b.duel ? 1.5 : 1)), { side, slot, place: i, expires: b.time + 13 });
  }
}

/** A hero in sheep costume looks like a sheep, except under the Beacon */
export const visible = (b, side, u) => u.costume <= 0 || b.sides[side].toy > 0;
/** Rival hero standing on our land */
export const raider = (b, side, u) => u.role === 'hero' && u.side !== side && u.hp > 0 && !u.air && u.swim <= 0 && b.land(u) === side && visible(b, side, u);

/** Stana's Big Pot: 60% more health for ten seconds. The old maximum comes back exactly */
export function grow(f) {
  if (f.big <= 0) f.max = Math.round(f.max * (1 + RULES.pot.health));
  f.big = RULES.pot.big;
  f.hp = Math.min(f.max, f.hp + Math.round((f.max * RULES.pot.health) / (1 + RULES.pot.health)));
}
export function shrink(f) {
  f.big = 0;
  f.max = Math.round(f.max / (1 + RULES.pot.health));
  f.hp = Math.min(f.hp, f.max);
}

function getUp(b, f) {
  if (f.role === 'hero') {
    const slot = b.slots[f.slot], p = b.onRoad(b.gateOf(f.side), f.side, 60);
    Object.assign(f, heroState(), { x: p.x, y: p.y, hp: f.max, air: null, dazed: 0, home: vec(p.x, p.y), moving: false });
    b.emit('revive', f, 1, { slot: slot.index });
    sendHero(b, slot, f.post);
    return;
  }
  const base = b.bases[f.pad];
  Object.assign(f, { x: base ? base.x : f.home.x, y: base ? base.y : f.home.y, hp: f.max, moving: true, rest: 0, air: null, dazed: 0 });
  b.emit('revive', f, 0);
}
/** A friend loses health. by: Unit that hit him or null */
export function hurtFriend(b, f, amount, by = null) {
  if (f.hp <= 0) return;
  f.hp -= Math.max(0, Math.round(amount));
  f.hurt = 0.18;
  if (f.role === 'hero') f.song = f.costume = 0;
  if (f.hp > 0) return;
  f.hp = 0;
  f.foe = null;
  f.fighting = false;
  f.air = null;
  f.dazed = 0;
  if (f.big > 0) shrink(f);
  if (f.role !== 'hero') {
    f.ready = b.time + 6;
    if (f.role === 'reserve') f.expires = 0;
    b.emit('hurt', f, 0);
    return;
  }
  // at home a friend can wake him. Abroad and in the Commons the crowd throws him home
  const slot = b.slots[f.slot], abroad = b.duel && b.land(f) !== f.side, home = !b.duel || (!abroad && dist(f, STONES) > 150);
  drop(b, slot);
  Object.assign(f, heroState(), { moving: false, away: home ? 0 : 1, ready: b.time + (b.lastLight ? RULES.hero.nap : home ? RULES.hero.down : RULES.hero.thrown) });
  slot.spite += RULES.spite.down;
  const rival = by && b.duel && by.side !== f.side && by.role ? by : null;
  if (rival && abroad) {
    b.payAll(rival.side, RULES.hero.thief);
    b.count(rival.slot, 'stopped');
  }
  b.emit('down', f, home ? 1 : 0, { slot: f.slot, by: rival ? rival.slot : -1 });
}

function asleep(b, f) {
  if (f.role === 'hero') {
    const left = f.ready - b.time;
    b.count(f.slot, 'downTime', DT);
    if (f.air) fly(b, f);
    else if (f.away < 2 && left <= (f.away ? 4.3 : 2.2)) {
      // the crowd throws him home. From abroad that is a long, high arc
      const p = b.onRoad(b.gateOf(f.side), f.side, 60);
      f.away = 2;
      f.wake = 0;
      launch(b, f, p, Math.max(0.5, Math.min(2.6, left - 0.4)));
      b.emit('thrown', f, 0, { slot: f.slot });
    } else if (!f.away) {
      let friendly = null;
      for (const o of b.slots) if (o.side === f.side && o.unit !== f && awake(o.unit) && dist(o.unit, f) < RULES.hero.wakeRadius) friendly = friendly ?? o;
      f.wake = friendly ? f.wake + DT / RULES.hero.wake : 0;
      if (f.wake >= 1) {
        Object.assign(f, { hp: Math.round(f.max / 2), wake: 0, home: vec(f.x, f.y), moving: false });
        b.count(friendly, 'woken');
        b.emit('revive', f, 2, { slot: f.slot });
        return;
      }
    }
  }
  if (f.ready <= b.time) getUp(b, f);
}

/** May f fight this rival hero? Heroes take on any rival they see, fighters only somebody on their own land */
const rivalFor = (b, f, u) => (f.role === 'hero' ? f.costume <= 0 && u.hp > 0 && !u.air && u.swim <= 0 && visible(b, f.side, u) && sameBank(b, f.home, u) : raider(b, f.side, u));
const sameBank = (b, p, q) => bank(b.field, p) * bank(b.field, q) >= 0;
function lose(b, f, reach) {
  const e = f.foe;
  return e.hp <= 0 || dist(f.home, e) > reach + 18 || (e.role === 'hero' && !rivalFor(b, f, e));
}
function seek(b, f, reach) {
  const hx = f.home.x, hy = f.home.y, max = reach * reach;
  let best = Infinity, foe = null;
  for (const e of b.enemies) {
    if (e.side !== f.side || e.hp <= 0) continue;
    const dx = e.x - hx, dy = e.y - hy;
    if (dx * dx + dy * dy > max) continue;
    const v = (e.foes ? 100 : 0) + dist(f, e) + 0.013 * e.remaining;
    if (v < best) {
      best = v;
      foe = e;
    }
  }
  if (b.duel) {
    for (const s of b.slots) {
      const u = s.unit;
      if (u.side === f.side || dist(f.home, u) > reach || !rivalFor(b, f, u)) continue;
      const v = dist(f, u) + (s.carry ? -60 : 20);
      if (v < best) {
        best = v;
        foe = u;
      }
    }
    if (f.role === 'hero') for (const a of b.actors) if (a.kind === 'tax' && a.side === f.side && a.hp > 0 && dist(f.home, a) <= reach && dist(f, a) - 40 < best) {
      best = dist(f, a) - 40;
      foe = a;
    }
  }
  f.foe = foe;
  if (foe && foe.foes !== undefined) foe.foes++;
}
/** Is somebody with Rally on this side? Set at the start of every step */
const rushing = [false, false];

function stepFriend(b, f) {
  if (f.hp <= 0) return asleep(b, f);
  const hit = tickUnit(f), hero = f.role === 'hero', slot = hero ? b.slots[f.slot] : null;
  if (f.big > 0 && cool(f.big) === 0) shrink(f);
  else if (f.big > 0) f.big = cool(f.big);
  if (hero) {
    if (f.rush > 0) f.rush = cool(f.rush);
    if (f.song > 0) f.song = cool(f.song);
    if (f.costume > 0) f.costume = cool(f.costume);
    if (f.slow > 0) f.slow = cool(f.slow);
  }
  if (f.air) return fly(b, f);
  if (hero && f.swim > 0) return swim(b, f);
  if (hero && f.bees > 0) {
    f.bees = cool(f.bees);
    if (f.bees > 0) return buzz(b, f);
    f.swarm = false;
  }
  if (f.dazed > 0) {
    f.dazed = cool(f.dazed);
    if (f.dazed > 0) return;
  }
  if (hero && f.song > 0) return;
  const base = f.pad >= 0 ? b.bases[f.pad] : null, speed = hero ? heroSpeed(b, slot) : base && base.variant === 1 && base.fork === 1 ? 217 : 155;
  if (f.moving) {
    const way = hero && f.way.length > 0, next = way ? f.way[0] : f.home;
    towards(b, f, next, speed, 0, !way);
    if (dist(f, next) > (way ? 14 : 6)) return;
    if (way) return void f.way.shift();
    f.moving = false;
    f.faceX = front(b, f.side);
    f.faceY = 0;
  }
  if (hero) {
    if (slot.carry) return;
    if (slot.errand) {
      // he came for a sheep. Only a neighbour who wants the same one starts a fight
      const other = tugger(b, slot);
      if (!other || !rivalFor(b, f, other)) return;
      f.foe = other;
    } else if (!f.foe && b.actors.length && joinParty(b, f, slot, speed)) return;
  }
  // a foe: straw on our own road, a rival hero, or the Tax Collector
  const reach = hero ? RULES.hero.reach : 70;
  if (f.foe && lose(b, f, reach)) f.foe = null;
  if (!f.foe && (b.tick + f.id) % 4 === 0) seek(b, f, reach);
  const foe = f.foe;
  if (!foe) {
    towards(b, f, f.home, speed * 0.74, 2);
    if (dist(f, f.home) < 3) {
      f.faceX = front(b, f.side);
      f.faceY = 0;
    }
    if (f.rest <= 0 && f.hp < f.max) f.hp = Math.min(f.max, f.hp + f.max * DT * RULES.hero.heal);
    return;
  }
  const near = foe.kind === 'horse' || foe.kind === 'chief' ? 25 : 20;
  if (dist(f, foe) > near + 2) return towards(b, f, foe, speed, near);
  face(f, foe);
  f.fighting = true;
  // the first one who fights a straw man holds him. In the Campaign nobody sees a hero in sheep costume
  if (foe.held === null && !(hero && f.costume > 0 && !b.duel)) foe.held = f;
  if (hit) strike(b, f, foe, hero, slot, base);
  if (f.rest <= 0) {
    const fast = (hero ? f.rush > 0 : rushing[f.side]) ? 1.35 : 1;
    f.rest = (hero ? HEROES[slot.hero].rest : base ? BUILDINGS[1].period[base.level - 1] / tempo(b, base) : 0.8) / fast;
    f.swing = 0.405;
  }
}
function strike(b, f, foe, hero, slot, base) {
  let power = hero ? (HEROES[slot.hero].damage * (39 + 6 * b.stage)) / 45 : base ? BUILDINGS[1].damage[base.level - 1] * strengthOf(b, base) : 20 + 3 * b.stage;
  if (f.big > 0) power *= RULES.pot.power;
  if (foe.role === 'hero') hurtFriend(b, foe, power, f);
  else if (foe.kind === 'tax') hitTax(b, foe, power, f.slot);
  else {
    const dealt = damage(b, foe, power * (hero ? b.might : b.duel ? 0.5 + b.might * 0.25 : 1), base, f.slot);
    if (base) afterHit(b, base, foe, dealt);
  }
  b.emit('swing', foe, hero ? 1 : 0);
}

/** Shoved, thrown and swept people fly in an arc. to: where they come down */
export function launch(b, f, to, time, daze = 0) {
  const p = vec(clamp(to.x, 20, b.field.width - 20), clamp(to.y, 20, b.field.height - 20));
  f.air = { fx: f.x, fy: f.y, tx: p.x, ty: p.y, t: 0, time, daze };
  f.foe = null;
  f.moving = false;
  f.swing = 0;
  if (f.role !== 'hero') return;
  f.way = [];
  f.song = f.costume = f.dance = 0;
  b.count(f.slot, 'flown', dist(f, p) / 10);
}
function fly(b, f) {
  const a = f.air;
  a.t += DT;
  const k = clamp(a.t / a.time), slot = f.role === 'hero' ? b.slots[f.slot] : null;
  f.x = a.fx + (a.tx - a.fx) * k;
  f.y = a.fy + (a.ty - a.fy) * k;
  if (k < 1) return;
  f.air = null;
  if (f.hp <= 0) return b.emit('land', f, 0, { slot: f.slot });
  if (!wet(b.field, f)) {
    f.dazed = a.daze;
    b.emit('land', f, 0, { slot: slot ? f.slot : -1 });
    if (!slot) f.moving = true;
    else if (slot.carry) carryHome(b, slot);
    else f.home = vec(f.x, f.y);
    return;
  }
  b.emit('splash', f, 1, { slot: slot ? f.slot : -1 });
  if (!slot) {
    ashore(b.field, f);
    f.dazed = 1;
    f.moving = true;
    return;
  }
  f.swim = RULES.shove.swim;
  f.home = ashore(b.field, vec(f.x, f.y));
  b.count(slot, 'swum');
  drop(b, slot);
}
/** Two seconds in the river: he drifts downstream and to the bank */
function swim(b, f) {
  const k = Math.min(1, DT / f.swim);
  f.swim = cool(f.swim);
  f.x += (f.home.x - f.x) * k;
  f.y = Math.min(b.field.height - 30, f.y + 12 * DT);
  f.home.y = f.y;
  if (f.swim === 0) f.x = f.home.x;
}

export function stepFriends(b) {
  let expired = false;
  rushing[0] = rushing[1] = false;
  for (const e of b.enemies) {
    e.foes = 0;
    e.held = null;
  }
  for (const f of b.friends) {
    if (f.expires <= b.time) expired = true;
    if (f.foe && f.foe.foes !== undefined) f.foe.foes++;
    if (f.rush > 0 && f.hp > 0) rushing[f.side] = true;
  }
  if (expired) b.friends = b.friends.filter((f) => f.expires > b.time);
  for (const f of b.friends) stepFriend(b, f);
}
stepFriends.recruits = recruits;
export { UNITS, WATER };
