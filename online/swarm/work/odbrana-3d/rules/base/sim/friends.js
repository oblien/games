// Heroes, fighters and recruits: walking, fighting, falling asleep and waking up. Movement and fighting are the original rules.
import { DT, clamp, dist, vec } from './math.js';
import { BUILDINGS, HEROES, RULES, UNITS } from './data.js';
import { damage } from './straw.js';
import { drop } from './sheep.js';

/**
 * @typedef {object} Unit fields shared by every person and straw man, the view animates from them
 * @property {number} id @property {number} x @property {number} y @property {number} hp @property {number} max
 * @property {number} swing 0.405 -> 0 while hitting, the hit lands at 0.255 @property {number} hurt @property {number} rest
 * @property {number} run 0..1 how much it runs right now @property {number} stride distance walked @property {number} faceX @property {number} faceY @property {boolean} fighting
 * Friends also have: role 'hero' | 'ally' | 'reserve', side, slot (owner, -1 none), pad (Company, -1 none), place, home {x,y}, foe (a Unit or null),
 * level, expires (battle seconds, Infinity), ready (seconds when he gets up), moving. Heroes: hero (index in HEROES), way ({x,y}[] points before home),
 * air {fx,fy,tx,ty,t,time}|null while flying, dazed (seconds), wake 0..1, rush (seconds of Rally), big (seconds of Big Pot), song (seconds), bees, costume, swim.
 */
export function makeUnit(id, p, hp) {
  return { id, x: p.x, y: p.y, hp, max: hp, swing: 0, hurt: 0, rest: 0, run: 0, stride: 0, faceX: 1, faceY: 0, fighting: false };
}
/** Timers of one unit. True on the step where the hit of a swing lands. */
export function tickUnit(u) {
  const before = u.swing;
  u.rest = Math.max(0, u.rest - DT);
  u.swing = Math.max(0, u.swing - DT);
  u.hurt = Math.max(0, u.hurt - DT);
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
function towards(u, p, speed, stop = 0) {
  const d = dist(u, p);
  if (d <= stop + 0.2) return;
  const ease = clamp((d - stop) / 19, 0.32, 1), k = Math.min(d - stop, speed * DT * ease) / d;
  walk(u, vec(u.x + (p.x - u.x) * k, u.y + (p.y - u.y) * k));
}

const friend = (b, role, p, home, hp, more) => {
  const f = { ...makeUnit(b.id(), p, hp), role, side: 0, slot: -1, pad: -1, place: 0, home: vec(home.x, home.y), foe: null, level: 1, expires: Infinity, ready: 0, moving: true, ...more };
  b.friends.push(f);
  return f;
};
export function heroHealth(b, hero) {
  const base = HEROES[hero].hp;
  return Math.round(b.duel ? base : (base * (250 + 42 * b.stage)) / 292);
}
export function addHero(b, slot) {
  const side = slot.side, road = b.field.roads[b.field.gates[side]], n = b.sides[side].size, d = road.length - 160 - 34 * slot.place, p = road.at(d, n > 1 ? (slot.place % 2 ? 14 : -14) : 0);
  slot.unit = friend(b, 'hero', p, p, heroHealth(b, slot.hero), { side, slot: slot.index, hero: slot.hero, way: [], air: null, dazed: 0, wake: 0, rush: 0, big: 0, song: 0, bees: 0, costume: 0, swim: 0, moving: false });
  slot.unit.faceX = side ? 1 : -1;
}
/** Everything a hero can walk to. Roads attract the order, the river pushes it to a bank. */
export function spot(b, p) {
  const f = b.field, q = vec(clamp(p.x, 24, f.width - 24), clamp(p.y, 24, f.height - 24));
  let best = 46, at = q;
  for (let i = 0; i < f.roads.length; i++) {
    const r = f.roads[i], c = r.at(clamp(r.closest(q).d, 8, r.length - 30)), d = dist(c, q);
    if (d < best) {
      best = d;
      at = vec(c.x, c.y);
    }
  }
  if (f.river && !f.frozen && best === 46 && Math.abs(q.x - f.river) < 50 && dist(q, vec(f.river, f.height / 2)) > 40) at = vec(f.river + (q.x < f.river ? -54 : 54), q.y);
  return at;
}
/** Way points over the river: two bridges and the stepping stones */
export function crossing(b, from, to) {
  const f = b.field;
  if (!f.river || f.frozen || from.x < f.river === to.x < f.river) return [];
  let best = Infinity, y = 0;
  for (const c of [f.village[0].bridge.y, f.village[1].bridge.y, f.height / 2]) {
    const d = dist(from, vec(f.river, c)) + dist(vec(f.river, c), to);
    if (d < best) {
      best = d;
      y = c;
    }
  }
  const out = from.x < f.river ? -1 : 1;
  return [vec(f.river + out * 60, y), vec(f.river - out * 60, y)];
}
/** Send a hero somewhere. keep: the errand (sheep) stays */
export function sendHero(b, slot, p) {
  const u = slot.unit;
  u.way = crossing(b, u, p);
  u.home = vec(p.x, p.y);
  u.foe = null;
  u.moving = true;
  u.swing = 0;
}
export function moveHero(b, slot, p) {
  const u = slot.unit;
  if (u.hp <= 0 || u.air || u.swim > 0 || u.bees > 0) return false;
  u.song = 0;
  slot.errand = 0;
  sendHero(b, slot, spot(b, p));
  b.emit('order', u.home, 29, { slot: slot.index });
  return true;
}
export function heroSpeed(b, slot) {
  const u = slot.unit;
  let v = HEROES[slot.hero].speed;
  if (slot.carry && !b.perk(slot, 'shepherd')) v *= RULES.sheep.speed;
  if (u.rush > 0) v *= 1.35;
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
  return Math.round((75 + 31 * base.level) * (base.fork === 0 && base.level === 3 ? 2 : 1) * (1 + RULES.rank.power * base.rank) * (b.perk(owner, 'kinship') ? 1.2 : 1));
}
/** Fill a Company up to its size, everybody fresh */
export function muster(b, base) {
  const n = companySize(b, base), hp = fighterHealth(b, base);
  for (let i = 0; i < n; i++) {
    const home = formation(b, base.flag, i, n, base.side), f = b.friends.find((x) => x.pad === base.index && x.place === i);
    if (f) Object.assign(f, { level: base.level, hp, max: hp, ready: 0, home });
    else friend(b, 'ally', base, home, hp, { side: base.side, slot: base.owner, pad: base.index, place: i, level: base.level });
  }
}
/** Three recruits for 13 seconds */
function recruits(b, side, at, slot) {
  for (let i = 0; i < 3; i++) friend(b, 'reserve', vec(at.x - 30 + i * 20, at.y + 30), formation(b, at, i, 3, side), Math.round((108 + b.stage * 14) * (b.duel ? 1.5 : 1)), { side, slot, place: i, expires: b.time + 13 });
}
/** Rival hero standing on our land */
export const raider = (b, side, u) => u.role === 'hero' && u.side !== side && u.hp > 0 && !u.air && b.land(u) === side && u.costume <= 0;

function getUp(b, f) {
  if (f.role === 'hero') {
    const slot = b.slots[f.slot], gate = b.gateOf(f.side), p = b.onRoad(gate, f.side, 60);
    Object.assign(f, { x: p.x, y: p.y, hp: f.max, wake: 0, way: [], home: vec(p.x, p.y), moving: false });
    b.emit('revive', f, 1, { slot: slot.index });
    return;
  }
  const base = b.bases[f.pad];
  Object.assign(f, { x: base ? base.x : f.home.x, y: base ? base.y : f.home.y, hp: f.max, moving: true, rest: 0 });
  b.emit('revive', f, 0);
}
/** A friend loses health. by: Unit that hit him or null */
export function hurtFriend(b, f, amount, by = null) {
  if (f.hp <= 0) return;
  f.hp -= Math.round(amount);
  f.hurt = 0.18;
  if (f.role === 'hero') f.song = f.costume = 0;
  if (f.hp > 0) return;
  f.hp = 0;
  f.foe = null;
  f.fighting = false;
  if (f.role !== 'hero') {
    f.ready = b.time + 6;
    if (f.role === 'reserve') f.expires = 0;
    b.emit('hurt', f, 0);
    return;
  }
  const slot = b.slots[f.slot], home = !b.duel || b.land(f) === f.side, fast = b.lastLight;
  drop(b, slot, by);
  f.wake = 0;
  f.way = [];
  f.moving = false;
  f.away = home ? 0 : 1;
  f.ready = b.time + (fast ? 3 : home ? RULES.hero.down : RULES.hero.thrown);
  slot.spite += RULES.spite.down;
  if (by && by.role === 'hero' && b.duel) {
    b.payAll(by.side, 15);
    if (!home) b.count(by.slot, 'stopped');
  }
  b.emit('down', f, home ? 1 : 0, { slot: f.slot, by: by && by.role === 'hero' ? by.slot : -1 });
}

function stepFriend(b, f) {
  if (f.hp <= 0) {
    if (f.role === 'hero') {
      b.count(f.slot, 'downTime', DT);
      if (!f.away) {
        let helped = false;
        for (const o of b.friends) if (o.role === 'hero' && o !== f && o.side === f.side && o.hp > 0 && !o.air && dist(o, f) < RULES.hero.wakeRadius) helped = true;
        f.wake = helped ? f.wake + DT / RULES.hero.wake : 0;
        if (f.wake >= 1) {
          Object.assign(f, { hp: Math.round(f.max / 2), wake: 0, home: vec(f.x, f.y), moving: false });
          b.emit('revive', f, 2, { slot: f.slot });
          return;
        }
      }
    }
    if (f.ready <= b.time) getUp(b, f);
    return;
  }
  const hit = tickUnit(f), hero = f.role === 'hero', slot = b.slots[f.slot];
  if (hero) {
    for (const key of ['rush', 'big', 'song', 'bees', 'costume', 'dazed', 'swim']) if (f[key] > 0) f[key] = Math.max(0, f[key] - DT);
    if (f.air) return fly(b, f, slot);
    if (f.dazed > 0 || f.swim > 0 || f.song > 0) return;
  }
  const base = f.pad >= 0 ? b.bases[f.pad] : null, quick = base && base.fork === 1 && base.level === 3 ? 1.4 : 1, speed = hero ? heroSpeed(b, slot) : 155 * quick;
  if (f.moving) {
    const next = hero && f.way.length ? f.way[0] : f.home;
    towards(f, next, speed);
    if (dist(f, next) > 6) return;
    if (next !== f.home) {
      f.way.shift();
      return;
    }
    f.moving = false;
    f.faceX = f.side ? 1 : -1;
    f.faceY = 0;
  }
  if (hero && slot.carry) return;
  // a foe: straw on our own road, or a rival hero on our land
  const reach = hero ? RULES.hero.reach : 70;
  if (f.foe && (f.foe.hp <= 0 || dist(f.home, f.foe) > reach + 18 || (f.foe.role === 'hero' && !raider(b, f.side, f.foe)))) f.foe = null;
  if (!f.foe) {
    let best = Infinity;
    for (const e of b.enemies) {
      if (e.side !== f.side || e.hp <= 0 || dist(f.home, e) > reach) continue;
      const v = (b.friends.some((o) => o !== f && o.foe === e) ? 100 : 0) + dist(f, e) + 0.013 * e.remaining;
      if (v < best) {
        best = v;
        f.foe = e;
      }
    }
    if (b.duel) for (const s of b.slots) {
      if (!raider(b, f.side, s.unit) || dist(f.home, s.unit) > reach) continue;
      const v = dist(f, s.unit) + (s.carry ? -60 : 20);
      if (v < best) {
        best = v;
        f.foe = s.unit;
      }
    }
  }
  const foe = f.foe;
  if (!foe) {
    towards(f, f.home, speed * 0.74, 2);
    if (dist(f, f.home) < 3) {
      f.faceX = f.side ? 1 : -1;
      f.faceY = 0;
    }
    if (f.rest <= 0) f.hp = Math.min(f.max, f.hp + f.max * DT * RULES.hero.heal);
    return;
  }
  const near = foe.kind === 'horse' || foe.kind === 'chief' ? 25 : 20;
  if (dist(f, foe) > near + 2) return towards(f, foe, speed, near);
  face(f, foe);
  f.fighting = true;
  const fast = f.rush > 0 || (!hero && b.friends.some((h) => h.role === 'hero' && h.side === f.side && h.rush > 0)) ? 1.35 : 1;
  if (hit) {
    let power = hero ? (HEROES[slot.hero].damage * (39 + 6 * b.stage)) / 45 : base ? BUILDINGS[1].damage[base.level - 1] * (1 + RULES.rank.power * base.rank) : 20 + 3 * b.stage;
    if (hero && f.big > 0) power *= 1.4;
    if (foe.role === 'hero') hurtFriend(b, foe, power, f);
    else damage(b, foe, power * (hero ? b.might : b.duel ? 0.5 + b.might * 0.25 : 1), base, f.slot);
    b.emit('swing', foe, hero ? 1 : 0);
  }
  if (f.rest <= 0) {
    f.rest = (hero ? HEROES[slot.hero].rest : base ? BUILDINGS[1].period[base.level - 1] : 0.8) / fast;
    f.swing = 0.405;
  }
}
/** Shoved, thrown and swept heroes fly in an arc */
export function launch(b, f, to, time, daze = 0) {
  const p = vec(clamp(to.x, 20, b.field.width - 20), clamp(to.y, 20, b.field.height - 20));
  f.air = { fx: f.x, fy: f.y, tx: p.x, ty: p.y, t: 0, time, daze };
  f.foe = null;
  f.way = [];
  f.moving = false;
  f.swing = 0;
  if (f.role === 'hero') b.count(f.slot, 'flown', dist(f, p) / 10);
}
function fly(b, f, slot) {
  const a = f.air;
  a.t += DT;
  const k = clamp(a.t / a.time);
  f.x = a.fx + (a.tx - a.fx) * k;
  f.y = a.fy + (a.ty - a.fy) * k;
  if (k < 1) return;
  f.air = null;
  f.home = vec(f.x, f.y);
  f.dazed = a.daze;
  const river = b.field.river, dry = !river || b.field.frozen || Math.abs(f.x - river) > 40 || b.field.village.some((v) => Math.abs(v.bridge.y - f.y) < 26) || Math.abs(f.y - b.field.height / 2) < 30;
  if (dry) return b.emit('land', f, 0, { slot: slot.index });
  f.swim = RULES.shove.swim;
  f.x = f.home.x = river + (f.x < river ? -56 : 56);
  b.emit('splash', vec(river, f.y), 1, { slot: slot.index });
}

export function stepFriends(b) {
  let expired = false;
  for (const f of b.friends) if (f.expires <= b.time) expired = true;
  if (expired) b.friends = b.friends.filter((f) => f.expires > b.time);
  for (const f of b.friends) stepFriend(b, f);
}
stepFriends.recruits = recruits;
export { UNITS };
