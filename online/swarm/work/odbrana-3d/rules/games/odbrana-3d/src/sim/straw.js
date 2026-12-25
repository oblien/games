// The straw army: spawn, march, fight, fall, and the six bosses of the Campaign. Movement and fighting are the original rules.
import { DT, clamp, dist } from './math.js';
import { RULES, UNITS } from './data.js';
import { face, hurtFriend, makeUnit, tickUnit, walk } from './friends.js';
import { lit } from './forts.js';

/**
 * Straw has the fields of makeUnit and: kind (key of UNITS), side (the village it attacks), road, lane, d (walked on the road), remaining,
 * speed, wave, slow (seconds), strength (0..0.55), stun (seconds), waiting, inspired, marked (damage already in the air),
 * bought (slot + 1 of the buyer, 0 = own wave), purse (bool), burn (damage per second), burning (seconds).
 * Chief only: boss (key of BOSSES or null), phase, timer, veil.
 */
export function spawn(b, order, side, at = 0) {
  const u = UNITS[order.kind], road = b.field.roads[order.road], lane = (b.rng() - 0.5) * 21, id = b.id(), chief = order.kind === 'chief';
  let hp = order.kind === 'decoy' ? 1 : (b.duel ? (u.feudHp ?? u.hp) : u.hp) * b.strength(side, order.wave);
  if (chief && !b.duel) hp *= 0.82 * b.rows[0].units;
  let speed = u.speed * (0.96 + 0.08 * b.rng());
  if (b.field.weather === 'wind' && order.kind === 'horse') speed *= 0.82;
  if (b.field.weather === 'rain') speed *= 0.91;
  if (b.cfg.vow && !b.duel) speed *= 1.12;
  const e = { ...makeUnit(id, road.at(at, lane), Math.max(1, Math.round(hp))), kind: order.kind, side, road: order.road, lane, d: at, remaining: road.length - at, speed, wave: order.wave, slow: 0, strength: 0, stun: 0, waiting: 0, inspired: false, marked: 0, bought: order.bought, purse: !chief && order.kind !== 'decoy' && id % RULES.purse.every === 0, burn: 0, burning: 0, boss: null, phase: 0, timer: 0, veil: false };
  if (chief && !b.duel) {
    e.boss = b.field.boss ?? ['ram', 'drummer', 'shade', 'rider', 'banner', 'marshal'][order.wave % 6];
    e.timer = b.time + 3.7;
  }
  b.enemies.push(e);
  if (chief || order.kind === 'decoy') b.emit('boss', e, 0, { side, unit: e.id });
  return e;
}

/** Everything that hurts straw goes through here. base: the building that did it, or slot: the player */
export function damage(b, e, amount, base = null, slot = -1) {
  if (e.hp <= 0) return 0;
  if (e.veil && base && base.variant !== 3 && !lit(b, base, base.side)) return 0;
  if ((e.boss === 'ram' || e.boss === 'marshal') && e.hp > e.max / 2) amount *= 0.68;
  if (e.kind === 'guard' && base && base.variant === 0) amount *= 0.64;
  const n = Math.max(1, Math.round(amount)), dealt = Math.min(n, e.hp), owner = base ? base.owner : slot;
  if (base) base.hits += dealt;
  b.count(owner, 'damage', dealt);
  e.hp -= n;
  e.hurt = 0.15;
  if (e.hp <= 0) fall(b, e, owner, base);
  return dealt;
}
function fall(b, e, owner, base) {
  e.hp = 0;
  const u = UNITS[e.kind], share = b.rows[e.side].share;
  let gold = b.duel ? u.gold * (e.bought ? RULES.boughtBounty : 1) * (b.behind(e.side) >= RULES.underdogGap ? RULES.underdogGold : 1) : u.reward / (e.kind === 'chief' ? 1 : b.rows[0].units);
  if (b.sides[e.side].magpies > 0) {
    if (b.duel) {
      gold /= 2;
      b.payAll(1 - e.side, Math.ceil(gold * share));
    } else gold *= 2;
  }
  if (gold > 0) b.payAll(e.side, b.duel ? Math.ceil(gold * share) : gold * share);
  if (base && base.guest === 7) for (const s of new Set([base.owner, b.bases[base.mate]?.owner ?? base.owner])) b.pay(b.slots[s], 2);
  const slot = b.slots[owner];
  if (slot) {
    b.count(slot, 'kills');
    const i = b.stat(slot, 'closest'), steps = Math.max(1, Math.round(e.remaining / 10));
    if (steps < i) b.count(slot, 'closest', steps - i);
  }
  b.emit('fall', e, Math.ceil(gold * share), { side: e.side, unit: e.id, what: e.kind });
  if (e.purse) b.purses.push({ id: b.id(), x: e.x, y: e.y, left: RULES.purse.time });
  if (e.kind === 'decoy') for (let i = 0; i < 4; i++) spawn(b, { kind: 'scout', road: e.road, wave: e.wave, bought: e.bought }, e.side, Math.max(0, e.d - i * 14));
}

function stepOne(b, e, banners) {
  if (e.hp <= 0) return;
  const hit = tickUnit(e), chief = e.kind === 'chief';
  if (e.burning > 0) {
    e.burning = Math.max(0, e.burning - DT);
    e.hp -= e.burn * DT;
    if (e.hp <= 0) return fall(b, e, -1, null);
  }
  if (e.boss) boss(b, e);
  e.stun = Math.max(0, e.stun - DT);
  e.slow = Math.max(0, e.slow - DT);
  if (!e.slow) e.strength = 0;
  if (e.stun > 0) return;
  e.inspired = banners.some((s) => s !== e && s.side === e.side && s.hp > 0 && dist(s, e) < 108);
  const by = b.friends.find((f) => f.hp > 0 && f.fighting && f.foe === e);
  if (by) {
    e.fighting = true;
    face(e, by);
    if (e.rest <= 0 && UNITS[e.kind].hit) {
      e.rest = chief ? 0.88 : 1.12;
      e.swing = 0.405;
    }
    if (hit) hurtFriend(b, by, UNITS[e.kind].hit * (1 + b.stage * 0.12), e);
    e.waiting += DT;
    if (!chief || e.waiting < 2.25) return;
  } else e.waiting = 0;
  const road = b.field.roads[e.road];
  e.d += e.speed * (1 - e.strength * (chief ? 0.45 : 1)) * (e.inspired ? 1.21 : 1) * DT;
  e.remaining = road.length - e.d;
  walk(e, road.at(e.d, e.lane));
  if (e.remaining > 0) return;
  e.hp = 0;
  b.hurtGate(e.side, b.duel ? UNITS[e.kind].hearts : UNITS[e.kind].cost, e);
}
/** The six bosses of the original */
function boss(b, e) {
  const others = () => b.enemies.some((o) => o !== e && o.hp > 0 && dist(o, e) < 140);
  if (e.boss === 'banner' && others()) e.hp = Math.min(e.max, e.hp + DT * 28 * b.rows[0].units);
  if (e.boss === 'shade') {
    const veil = b.time % 6.1 < 2.3 && !lit(b, e, e.side);
    if (veil !== e.veil) b.emit('vanish', e, veil ? 1 : 0);
    e.veil = veil;
  }
  if (e.boss === 'rider' && e.phase < 2 && e.d >= ((e.d + e.remaining) * (1 + e.phase)) / 3) {
    e.phase++;
    e.speed *= 1.45;
    b.emit('ring', e, 82);
  }
  if (e.boss === 'marshal' && e.hp <= e.max / 2 && !e.phase) {
    e.phase++;
    e.speed *= 1.5;
    b.emit('ring', e, 110);
  }
  if ((e.boss === 'drummer' || e.boss === 'marshal') && b.time >= e.timer) {
    e.timer = b.time + 6;
    for (let i = 0; i < 2; i++) spawn(b, { kind: i ? 'line' : 'scout', road: e.road, wave: e.wave, bought: 0 }, e.side, Math.max(0, e.d - i * 35 - 16));
    b.emit('drum', e, 0);
  }
}
export function stepStraw(b) {
  const banners = b.enemies.filter((e) => e.kind === 'standard'), list = b.enemies.slice();
  for (const e of list) {
    stepOne(b, e, banners);
    if (b.sides[e.side].hearts <= 0) break;
  }
  b.enemies = b.enemies.filter((e) => e.hp > 0);
}
export { clamp };
