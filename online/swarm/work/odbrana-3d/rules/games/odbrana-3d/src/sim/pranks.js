// Spite, the prank cards and everything that walks around for a while ("actors"): cart, wedding, tax collector, pot, rams, boulder, crash.
import { DT, createRandom, dist, mixSeed, vec } from './math.js';
import { PRANKS, RULES, TOYS } from './data.js';
import { RIVER, STONES } from './maps.js';
import { damage } from './straw.js';
import { hurtFriend, launch } from './friends.js';

/**
 * @typedef {object} Actor
 * @property {number} id @property {'cart'|'wedding'|'tax'|'pot'|'ram'|'boulder'|'crash'} kind @property {number} side whose road or land it is on @property {number} by slot index
 * @property {number} x @property {number} y @property {number} faceX @property {number} faceY @property {number} stride
 * @property {number} road -1 = none @property {number} d @property {number} lane @property {number} left seconds @property {number} n counter @property {number} hp @property {number} radius @property {number[]} hit ids that were hit already
 */
export function addActor(b, kind, more) {
  const a = { id: b.id(), kind, side: 0, by: -1, x: 0, y: 0, faceX: 1, faceY: 0, stride: 0, road: -1, d: 0, lane: 0, left: 10, n: 0, hp: 1, radius: 0, hit: [], ...more };
  if (a.road >= 0) Object.assign(a, b.field.roads[a.road].at(a.d, a.lane));
  b.actors.push(a);
  return a;
}

export function stepSpite(b, slot) {
  if (b.warmup || b.over || slot.card >= 0) return;
  const S = RULES.spite, need = b.sides[slot.side].row.spite;
  if (slot.cards === 0 && slot.spite === 0) slot.spite = Math.max(0.01, 1 - S.first / need);
  slot.spite += (DT / need) * (b.behind(slot.side) >= RULES.underdogGap ? S.behind : 1);
  if (slot.spite >= 1) drawCard(b, slot);
}
/** Deterministic draw: battle seed, player and number of the card */
export function drawCard(b, slot) {
  const rng = createRandom(mixSeed(b.seed, slot.index, slot.cards, 77)), gap = b.behind(slot.side), col = gap >= RULES.underdogGap ? 0 : gap <= -RULES.underdogGap ? 2 : 1;
  let roll = rng() * PRANKS.reduce((s, p) => s + p.odds[col], 0), card = 0;
  while (card < PRANKS.length - 1 && (roll -= PRANKS[card].odds[col]) >= 0) card++;
  if (slot.cards === 0) card = 0; // everybody's first card is Goats
  slot.cards++;
  slot.card = card;
  slot.spite = 0;
  b.emit('card', slot.unit, card, { slot: slot.index });
}
export function playPrank(b, slot) {
  if (slot.card < 0 || b.mode !== 'active') return false;
  const card = PRANKS[slot.card], foe = b.duel ? 1 - slot.side : slot.side, road = b.roadsOf(foe)[0], u = slot.unit;
  const front = () => b.enemies.filter((e) => e.side === foe && e.hp > 0).sort((x, y) => x.remaining - y.remaining || x.id - y.id).slice(0, 8);
  switch (card.key) {
    case 'goats':
      if (b.duel) {
        const best = b.bases.filter((x) => x && x.side === foe && x.goat <= 0).sort((x, y) => y.spent - x.spent || x.index - y.index).slice(0, 3);
        for (const x of best) {
          x.goat = card.time;
          x.taps = card.taps;
        }
      } else for (const e of front()) b.pushStraw(e, 90, 0.4);
      break;
    case 'wedding':
      addActor(b, 'wedding', { side: foe, by: slot.index, road, d: 20, left: 60, radius: card.radius });
      break;
    case 'cart':
      addActor(b, 'cart', { side: foe, by: slot.index, road, d: b.duel ? 20 : b.field.roads[road].length - 20, left: 12, radius: card.radius });
      break;
    case 'tax': {
      const rich = b.slots.filter((s) => s.side === foe).sort((x, y) => y.gold - x.gold || x.index - y.index)[0], v = b.field.village[foe];
      if (b.duel) addActor(b, 'tax', { side: foe, by: slot.index, x: v.bridge.x, y: v.bridge.y, left: 30, n: rich.index, hp: card.hp });
      else for (const e of front().slice(0, 1)) e.stun = Math.max(e.stun, 5);
      break;
    }
    case 'bees':
      if (b.duel) {
        const pen = b.field.village[slot.side].pen, near = b.slots.filter((s) => s.side === foe && s.unit.hp > 0).sort((x, y) => dist(x.unit, pen) - dist(y.unit, pen) || x.index - y.index)[0];
        if (near) sting(b, near.unit, card.time);
      } else for (const e of front()) b.pushStraw(e, 60, 1.5);
      break;
    case 'fog':
      if (b.duel) b.sides[foe].fog = card.time;
      else for (const e of b.enemies) e.stun = Math.max(e.stun, 2.5);
      break;
    case 'magpies':
      b.sides[foe].magpies = card.time;
      break;
    case 'costume':
      u.costume = card.time;
      break;
  }
  b.count(slot, 'pranks');
  b.emit('prank', u, slot.card, { slot: slot.index, side: foe });
  slot.card = -1;
  slot.spite = 0;
  return true;
}
function sting(b, u, time) {
  u.bees = time;
  u.moving = false;
  u.way = [];
  b.emit('bees', u, 0, { slot: u.slot });
}
/** Tap a goat on the roof. a = pad */
export function shoo(b, slot, pad) {
  const base = b.bases[pad];
  if (!base || base.goat <= 0 || base.side !== slot.side) return false;
  base.taps--;
  b.emit('shoo', base, base.taps, { slot: slot.index, pad });
  if (base.taps > 0) return true;
  base.goat = 0;
  b.count(slot, 'shooed');
  b.emit('goatgone', base, 1, { slot: slot.index, pad });
  return true;
}
function move(b, a, speed) {
  const p = b.field.roads[a.road].at(Math.max(0, a.d + speed * DT), a.lane), d = dist(p, a);
  if (d > 0.001) {
    a.faceX = (p.x - a.x) / d;
    a.faceY = (p.y - a.y) / d;
  }
  a.d += speed * DT;
  a.stride += d;
  a.x = p.x;
  a.y = p.y;
  return a.d > 0 && a.d < b.field.roads[a.road].length;
}
function stepActor(b, a) {
  a.left -= DT;
  if (a.kind === 'cart') {
    if (!move(b, a, b.duel ? 380 : -380)) return false;
    for (const f of b.friends) if (b.duel && f.side === a.side && f.hp > 0 && !f.air && !a.hit.includes(f.id) && dist(f, a) < a.radius) {
      a.hit.push(f.id);
      const to = vec(f.x + (f.y > a.y ? 60 : -60) * 0.4, f.y + (f.y > a.y ? 70 : -70));
      if (f.role === 'hero') launch(b, f, to, 0.7, 2);
      else {
        f.rest = 2;
        hurtFriend(b, f, 40);
      }
    }
    if (!b.duel) for (const e of b.enemies) if (e.hp > 0 && !a.hit.includes(e.id) && dist(e, a) < a.radius) {
      a.hit.push(e.id);
      damage(b, e, 140, null, a.by);
      b.pushStraw(e, 60, 0.6);
    }
  } else if (a.kind === 'wedding') {
    let faster = 1;
    for (const s of b.slots) if (s.unit.hp > 0 && dist(s.unit, a) < 60) {
      faster = 2;
      a.n += DT;
      if (a.n >= 2 && !a.hit.includes(s.index)) {
        a.hit.push(s.index);
        b.pay(s, 40);
        b.count(s, 'danced');
        b.emit('dance', s.unit, 40, { slot: s.index });
      }
    }
    if (!move(b, a, 110 * faster)) return false;
    if (!b.duel) for (const e of b.enemies) if (dist(e, a) < 130) e.stun = Math.max(e.stun, 0.2);
  } else if (a.kind === 'ram' || a.kind === 'boulder') {
    if (!move(b, a, a.kind === 'ram' ? -330 : -260)) return false;
    for (const e of b.enemies) if (e.side === a.side && e.hp > 0 && !a.hit.includes(e.id) && dist(e, a) < 26) {
      a.hit.push(e.id);
      damage(b, e, (a.kind === 'ram' ? 45 : 160) * b.might, null, a.by);
      b.pushStraw(e, 90, 0.3);
    }
  } else if (a.kind === 'pot') {
    for (const f of b.friends) if (f.side === a.side && f.hp > 0 && !a.hit.includes(f.id) && dist(f, a) < 60) {
      a.hit.push(f.id);
      if (f.role === 'hero') f.big = 10;
      f.hp = Math.min(f.max * 1.6, f.hp + f.max * 0.6);
      b.emit('heal', f, 0);
    }
    for (const e of b.enemies) if (a.n > 0 && e.side === a.side && e.hp > 0 && !a.hit.includes(e.id) && dist(e, a) < 40) {
      a.hit.push(e.id);
      a.n--;
      e.stun = Math.max(e.stun, 2.5);
    }
  } else if (a.kind === 'crash') {
    if (a.left > 0) return true;
    for (const e of b.enemies) if (e.side === a.side && e.hp > 0 && dist(e, a) < 80) {
      damage(b, e, (a.n ? 70 : 90) * b.might, null, a.by);
      e.stun = Math.max(e.stun, 1);
    }
    b.emit('boom', a, 80);
  } else if (a.kind === 'tax') stepTax(b, a);
  return a.left > 0 && a.hp > 0;
}
function stepTax(b, a) {
  const rich = b.slots[a.n], thief = b.slots[a.by], v = b.field.village[a.side], to = a.left > 4 ? rich.unit : v.bridge, d = dist(to, a);
  if (d > 40) {
    const step = Math.min(d, 90 * DT);
    a.faceX = (to.x - a.x) / d;
    a.faceY = (to.y - a.y) / d;
    a.x += a.faceX * step;
    a.y += a.faceY * step;
    a.stride += step;
  } else if (a.left > 4 && rich.gold > 0) {
    const gold = Math.min(rich.gold, 5 * DT);
    a.lane += gold; // gold in the bag
    if (a.lane >= 1) {
      a.lane -= 1;
      b.pay(rich, -1);
      b.pay(thief, 1);
      b.count(rich, 'taxed');
    }
  }
  for (const f of b.friends) if (f.side === a.side && f.role === 'hero' && f.hp > 0 && !f.foe && dist(f, a) < 40) a.hp -= 60 * DT;
  if (a.hp <= 0) b.emit('taxout', a, 0, { side: a.side });
}
/** The toy on the stepping stones: stand there for two seconds */
function stepToy(b) {
  const T = RULES.toy;
  const toy = b.toy;
  if (toy.ready > 0) {
    toy.ready = Math.max(0, toy.ready - DT);
    return;
  }
  const on = b.slots.filter((s) => s.unit.hp > 0 && !s.unit.air && dist(s.unit, STONES) < T.radius), side = on[0]?.side ?? -1;
  if (side < 0 || on.some((s) => s.side !== side) || side !== toy.side) {
    toy.hold = 0;
    toy.side = on.some((s) => s.side !== side) ? -1 : side;
    return;
  }
  toy.hold += DT;
  if (toy.hold < T.hold) return;
  toy.hold = 0;
  toy.ready = T.wait;
  useToy(b, on[0], side);
}
function useToy(b, slot, side) {
  const mine = b.enemies.filter((e) => e.side === side && e.hp > 0), road = b.roadsOf(side)[0];
  switch (b.field.toy) {
    case 'bell':
      b.ringGate(side, 120, 0.8);
      break;
    case 'merchant':
      if (slot.card < 0) drawCard(b, slot);
      break;
    case 'sluice':
      for (const e of mine) if (Math.abs(e.x - RIVER.x) < 190) b.pushStraw(e, 400, 1);
      break;
    case 'boulder':
      addActor(b, 'boulder', { side, by: slot.index, road, d: b.field.roads[road].length - 10, left: 20 });
      break;
    case 'horn':
      for (const e of mine) e.stun = Math.max(e.stun, 2.5);
      break;
    case 'beacon':
      b.sides[side].toy = 15;
      break;
  }
  b.emit('toy', STONES, 0, { slot: slot.index, side, toy: b.field.toy });
}
export function stepPranks(b) {
  b.actors = b.actors.filter((a) => stepActor(b, a));
  for (const s of b.slots) {
    const u = s.unit;
    if (u.costume > 0) b.count(s, 'disguised', DT);
    if (u.bees > 0 && u.hp > 0 && !u.air) {
      const t = Math.floor(b.time * 4 + s.index) % 4, p = vec(u.x + [1, 0, -1, 0][t] * 260 * DT, u.y + [0, 1, 0, -1][t] * 260 * DT);
      Object.assign(u, { x: p.x, y: p.y, faceX: [1, 0, -1, 0][t], faceY: [0, 1, 0, -1][t], run: 1, stride: u.stride + 4, home: p, moving: false });
      for (const o of b.slots) if (o !== s && o.unit.hp > 0 && o.unit.bees <= 0 && u.bees < 3.4 && dist(o.unit, u) < 24) {
        sting(b, o.unit, 2);
        u.bees = 0;
        break;
      }
    }
  }
  if (b.duel && b.mode === 'active') stepToy(b);
}
export { TOYS };
