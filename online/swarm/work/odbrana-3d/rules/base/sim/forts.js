// The eight buildings: prices, ranges, building, fire and shots. Numbers and targeting are the original ones.
import { DT, clamp, dist, vec } from './math.js';
import { BUILDINGS, HASTE, RULES, SLOW } from './data.js';
import { damage } from './straw.js';
import { formation, companySize, launch, muster } from './friends.js';
import { afterHit, stepGift, unbond } from './bonds.js';

/**
 * @typedef {object} Base a building
 * @property {number} index pad number @property {number} x @property {number} y @property {number} side @property {number} owner slot index
 * @property {number} variant index in BUILDINGS @property {string} kind shape name for the view @property {number} level 1..3 @property {number} fork -1, 0, 1 @property {number} rank 0..5
 * @property {number} spent @property {number} cd @property {number} kick 0.26 -> 0 after a shot @property {number} born battle seconds of the last build or upgrade
 * @property {'first'|'strong'} priority @property {{x:number,y:number}} flag rally point @property {number} hits damage, healing or gold it made
 * @property {number} cheer @property {number} oro seconds left @property {number} cheerBy @property {number} cheerAt
 * @property {number} goat seconds a goat stays on the roof @property {number} taps taps left to shoo it
 * @property {number} mate pad of the bonded building, -1 @property {number} guest variant of the bonded building = the gift, -1 @property {number} giftCd
 */

/** Price for this player. level 0 = build, 1 and 2 = upgrades, from 3 on drill ranks */
export function price(b, slot, variant, level = 0, rank = 0) {
  let c = level < 3 ? BUILDINGS[variant].cost[level] : (RULES.rank.cost[rank] ?? Infinity);
  if (level === 0 && b.field.weather === 'frost') c += 10;
  if (level < 3 && ownTrade(b, slot, variant)) c *= 1 - RULES.trade.discount;
  if (level === 1 && b.perk(slot, 'builder')) c -= 20;
  return Math.round(c);
}
export const ownTrade = (b, slot, variant) => HERO_TRADE(b, slot) === BUILDINGS[variant].trade;
const HERO_TRADE = (b, slot) => slot.hero & 3; // heroes 0-3 and 4-7 are Captain, Keeper, Mason, Marksman in this order
/** Why this building cannot be built here: null = fine, else a short text for the button */
export function blocked(b, slot, variant) {
  const mine = b.bases.filter((x) => x && x.side === slot.side), vow = b.cfg.vow && !b.duel ? b.cfg.map % 6 : -1;
  if (variant === 7 && mine.some((x) => x.variant === 7)) return 'One Market is enough';
  if (vow === 0 && mine.length >= 4 + 2 * (b.sides[slot.side].size - 1)) return 'Vow: no more hearths';
  if (vow === 1 && mine.some((x) => x.variant === variant)) return 'Vow: one of each';
  return null;
}
export const levelCap = (b) => (b.cfg.vow && !b.duel && b.cfg.map % 6 === 3 ? 2 : 3);
export const lit = (b, p, side) => b.bases.some((x) => x && x.side === side && ((x.variant === 3 && dist(x, p) < 215 + 23 * x.level) || (x.guest === 3 && dist(x, p) < 60)));
export function reach(b, variant, level, pos, fork = -1, slot = null, base = null) {
  let r = BUILDINGS[variant].range[level - 1];
  if ((variant === 0 && fork === 1) || (variant === 3 && fork === 0) || (variant === 4 && fork === 1)) r += 64;
  if (slot && (variant === 0 || variant === 4) && b.perk(slot, 'eye')) r *= 1.08;
  if (base && base.guest === 4) r *= 1.2;
  if (variant === 0 || variant === 2 || variant === 4) {
    const side = pos.side ?? 0, seen = (base && base.guest === 3) || lit(b, pos, side);
    if (!seen) r *= (b.field.weather === 'night' ? 0.8 : b.field.weather === 'mist' ? 0.85 : 1) * (b.sides[side].fog > 0 ? 0.75 : 1);
  }
  return r;
}
export const reachOf = (b, base) => reach(b, base.variant, base.level, base, base.fork, b.slots[base.owner], base);

export function build(b, slot, pad, variant) {
  const site = b.field.sites[pad];
  if (!site || !BUILDINGS[variant] || site.side !== slot.side || b.bases[pad] || blocked(b, slot, variant)) return false;
  const cost = price(b, slot, variant);
  if (!b.spend(slot, cost)) return false;
  const near = b.onRoad(site, slot.side);
  const base = { index: pad, x: site.x, y: site.y, side: slot.side, owner: slot.index, variant, kind: BUILDINGS[variant].shape, level: 1, fork: -1, rank: 0, spent: cost, cd: variant === 7 ? 5 : 0, kick: 0, born: b.time, priority: variant === 4 ? 'strong' : 'first', flag: vec(near.x, near.y), hits: 0, cheer: 0, oro: 0, cheerBy: -1, cheerAt: -99, goat: 0, taps: 0, mate: -1, guest: -1, giftCd: 0 };
  b.bases[pad] = base;
  if (variant === 1) muster(b, base);
  b.emit('build', base, -cost, { slot: slot.index, pad });
  return true;
}
/** Anybody of the side may pay for an upgrade, the owner stays the owner */
export function raise(b, slot, base, fork = 0) {
  if (base.side !== slot.side) return false;
  const top = base.level >= levelCap(b);
  if (top && (base.level < 3 || base.rank >= RULES.rank.cost.length)) return false;
  const cost = price(b, slot, base.variant, base.level, base.rank);
  if (!b.spend(slot, cost)) return false;
  base.spent += cost;
  base.born = b.time;
  if (base.level === 3) base.rank++;
  else {
    base.level++;
    base.cd = base.variant === 7 ? 4 : 0;
    if (base.level === 3) base.fork = fork ? 1 : 0;
  }
  if (base.variant === 1 || base.guest === 1) muster(b, base);
  if (slot.index !== base.owner) b.count(slot, 'given', cost);
  b.emit('upgrade', base, -cost, { slot: slot.index, pad: base.index });
  return true;
}
export const refund = (b, base) => Math.round(base.spent * (b.warmup ? RULES.refundEarly : RULES.refund));
export function sell(b, slot, base) {
  if (base.owner !== slot.index) return false;
  const gold = refund(b, base);
  unbond(b, base);
  b.pay(slot, gold);
  b.bases[base.index] = null;
  b.friends = b.friends.filter((f) => f.pad !== base.index);
  b.emit('sell', base, gold, { slot: slot.index, pad: base.index });
  return true;
}
export function cycleTarget(b, slot, base) {
  if (base.side !== slot.side || ![0, 2, 4].includes(base.variant)) return false;
  base.priority = base.priority === 'first' ? 'strong' : 'first';
  return true;
}
export function rally(b, slot, base, p) {
  if (base.side !== slot.side || base.variant !== 1) return false;
  const at = b.onRoad(p, slot.side);
  if (dist(base, at) > reachOf(b, base)) return false;
  base.flag = vec(at.x, at.y);
  const n = companySize(b, base);
  for (const f of b.friends) if (f.pad === base.index) Object.assign(f, { home: formation(b, at, f.place, n, base.side), foe: null, moving: true, swing: 0 });
  b.emit('order', at, 29, { slot: slot.index });
  return true;
}

/** Forge of the neighbourhood: [share of the pause saved, extra damage] */
function forge(b, base) {
  let haste = 0, extra = 0;
  for (const x of b.bases) {
    if (!x || x.variant !== 6 || x.side !== base.side || x.goat > 0 || dist(x, base) > reachOf(b, x)) continue;
    haste = Math.max(haste, HASTE[x.level - 1] + (x.fork === 0 ? 0.12 : 0) + 0.02 * x.rank);
    if (x.fork === 1) extra = 0.32;
  }
  return [haste, extra];
}
/** How much faster it works right now because of people */
export function tempo(b, base) {
  let t = base.oro > 0 ? 1 + RULES.cheer.oro : base.cheer > 0 ? 1 + RULES.cheer.speed : 1;
  if (base.guest === 6 && ![0, 2, 3, 4].includes(base.variant)) t += 0.15;
  for (const s of b.slots) if (s.side === base.side && s.unit.song > 0 && dist(s.unit, base) < 200) return t + 0.3;
  return t;
}
export function power(b, base) {
  const owner = b.slots[base.owner];
  return (1 + RULES.rank.power * base.rank) * (ownTrade(b, owner, base.variant) ? 1 + RULES.trade.power : 1) * (b.perk(owner, 'mason') ? 1.06 : 1);
}
const quiet = (b, base) => base.goat > 0 || b.actors.some((a) => a.kind === 'wedding' && dist(a, base) < a.radius);

function fire(b, base) {
  base.kick = Math.max(0, base.kick - DT);
  for (const key of ['cheer', 'oro']) base[key] = Math.max(0, base[key] - DT);
  if (base.goat > 0) {
    base.goat = Math.max(0, base.goat - DT);
    b.count(base.owner, 'goatSeconds', DT);
    if (base.goat === 0) b.emit('goatgone', base, 0, { pad: base.index });
  }
  if (quiet(b, base)) return;
  stepGift(b, base);
  if (base.variant === 1 || base.variant === 6) return;
  base.cd = Math.max(0, base.cd - DT * tempo(b, base));
  if (base.cd > 0) return;
  const { variant, level, fork } = base, r = reachOf(b, base), data = BUILDINGS[variant];
  if (variant === 5) return heal(b, base, r);
  if (variant === 7) return trade(b, base);
  const near = [];
  for (const e of b.enemies) if (e.side === base.side && e.hp > 0 && dist(e, base) <= r) near.push(e);
  let thief = null;
  if (variant === 3 && b.duel) for (const s of b.slots) if (s.side !== base.side && s.unit.hp > 0 && b.land(s.unit) === base.side && dist(s.unit, base) <= r) thief = s;
  if (!near.length && !thief) return;
  const [haste, extra] = forge(b, base), hit = data.damage[level - 1] * power(b, base) * (1 + extra);
  let period = data.period[level - 1] * (1 - haste);
  if (variant === 3) {
    for (const e of near) {
      e.slow = period + 0.48;
      e.strength = Math.max(e.strength, SLOW[level - 1]);
      const dealt = damage(b, e, hit * (fork === 1 ? 3 : 1), base);
      afterHit(b, base, e, dealt);
    }
    base.cd = period;
    base.kick = 0.26;
    b.emit(thief ? 'alarm' : 'ring', base, r, { pad: base.index });
    return;
  }
  if (variant === 0 && fork === 0) period *= 0.5;
  const worth = hit * ((variant === 0 || variant === 4) && fork === 1 ? 2 : variant === 2 && fork === 1 ? 1.26 : 1);
  const targets = near.filter((e) => (variant === 2 || e.hp > e.marked) && !(e.veil && !lit(b, base, base.side)));
  if (!targets.length) return;
  targets.sort((p, q) => (base.priority === 'first' ? p.remaining - q.remaining : q.hp - q.marked - (p.hp - p.marked)) || p.id - q.id);
  base.cd = period;
  base.kick = 0.26;
  for (const e of targets.slice(0, variant === 4 && fork === 0 ? 2 : 1)) shoot(b, base, e, worth);
}
/** One shot of a Tower, a Keep or a falcon at one straw man */
export function shoot(b, base, e, hit, variant = base.variant) {
  if (variant === 4) {
    b.emit('falcon', base, 0, { tx: e.x, ty: e.y, pad: base.index });
    const dealt = damage(b, e, hit, base);
    b.emit('hit', e, 0);
    return afterHit(b, base, e, dealt);
  }
  const tower = variant === 0, d = dist(base, e), time = tower ? 0.1 + d / 1780 : 0.43 + d / 1410, lead = e.fighting || e.stun > 0 ? 0 : time * e.speed * (1 - e.strength);
  if (tower) e.marked += hit;
  b.shots.push({ kind: tower ? 'tower' : 'keep', from: vec(base.x, base.y), to: b.field.roads[e.road].at(e.d + lead, e.lane), enemy: tower ? e : null, source: base, slot: base.owner, side: base.side, time: 0, duration: time, damage: hit, radius: tower ? 0 : 60 + 7 * base.level + (base.fork === 1 && base.variant === 2 ? 39 : 0) });
}
function heal(b, base, r) {
  const amount = (12 + 10 * base.level) * (b.field.weather === 'heat' ? 2 : 1) * (base.fork === 1 ? 2 : 1) * power(b, base);
  for (const f of b.friends) {
    if (f.side !== base.side || dist(f, base) > r) continue;
    if (f.hp <= 0) {
      if (base.fork === 0) f.ready -= 1.35;
      continue;
    }
    const before = f.hp;
    f.hp = Math.min(f.max, f.hp + amount);
    if (f.hp > before) {
      base.hits += f.hp - before;
      b.emit('heal', f, 0);
    }
  }
  base.cd = 2.4 - 0.3 * (base.level - 1);
}
function trade(b, base) {
  if (!b.enemies.some((e) => e.side === base.side && e.hp > 0)) return;
  const gold = Math.ceil((14 + 6 * base.level) * b.rows[base.side].share * (1 + RULES.rank.power * base.rank));
  base.cd = base.fork === 0 ? 5.5 : 10 - 0.9 * (base.level - 1);
  base.hits += gold;
  b.payAll(base.side, gold);
  b.emit('coin', base, gold, { pad: base.index, side: base.side });
  if (base.fork === 1 && b.friends.filter((f) => f.role === 'reserve' && f.side === base.side).length < RULES.market.aidMax) stepForts.recruits(b, base.side, base.flag, base.owner);
}

function impact(b, s) {
  if (s.enemy) {
    s.enemy.marked = Math.max(0, s.enemy.marked - s.damage);
    if (s.enemy.hp <= 0) return;
    const dealt = damage(b, s.enemy, s.damage, s.source, s.slot);
    b.emit('hit', s.enemy, 0);
    if (s.source) afterHit(b, s.source, s.enemy, dealt);
    return;
  }
  const slide = s.kind === 'slide';
  let fooled = false;
  for (const e of b.enemies) {
    if (e.side !== s.side || e.hp <= 0 || dist(e, s.to) > s.radius) continue;
    if (slide && e.kind === 'decoy' && e.bought) {
      fooled = true;
      b.count(e.bought - 1, 'fooled');
    }
    const dealt = damage(b, e, s.damage, s.source, s.slot);
    if (slide) e.stun = Math.max(e.stun, e.kind === 'chief' ? 0.08 : 0.36);
    else if (s.source && s.source.fork === 0 && s.source.variant === 2) e.stun = Math.max(e.stun, e.kind === 'chief' ? 0.3 : 0.93);
    if (s.source) afterHit(b, s.source, e, dealt);
  }
  if (fooled) b.count(s.slot, 'wasted');
  if (slide && b.duel) for (const o of b.slots) if (!o.unit.air && o.unit.hp > 0 && dist(o.unit, s.to) < s.radius * 0.6) launch(b, o.unit, vec(o.unit.x + (o.unit.x < s.to.x ? -70 : 70), o.unit.y + (o.unit.y < s.to.y ? -40 : 40)), 0.6, 0.4);
  b.emit('boom', s.to, s.radius);
}
/** Rockfall: one big rock and four small ones */
function rockfall(b, slot, at) {
  const off = [[0, 0], [0, 48], [-48, 0], [0, -48], [48, 0]];
  off.forEach(([x, y], i) => {
    const to = vec(at.x + x, at.y + y);
    b.shots.push({ kind: 'slide', from: vec(to.x + 33, to.y - 22), to, enemy: null, source: null, slot: slot.index, side: slot.side, time: 0, duration: 0.33 + 0.115 * i, damage: ((i ? 32 : 110) + 5 * b.stage) * b.might, radius: i ? 82 : 108 });
  });
}
export function stepForts(b) {
  for (const base of b.bases) if (base) fire(b, base);
  const flying = [];
  for (const s of b.shots) {
    s.time += DT;
    if (s.time < s.duration) flying.push(s);
    else impact(b, s);
  }
  b.shots = flying;
}
stepForts.rockfall = rockfall;
export { clamp };
