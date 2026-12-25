// Sheep: graze, get stolen, carried home, thrown. Also purses on the ground, the Golden Ram and the flock of the Campaign.
import { DT, clamp, dist, vec } from './math.js';
import { RULES } from './data.js';
import { STONES, ashore } from './maps.js';
import { awake, free, sendHero } from './friends.js';

/**
 * @typedef {object} Sheep
 * @property {number} id 1..9 @property {number} x @property {number} y @property {number} hx @property {number} hy place where it grazes, or where it walks to
 * @property {number} pen -1 Commons, 0 or 1 = belongs to this side right now @property {'pen'|'loose'|'lift'|'carried'|'air'|'walk'} state
 * @property {number} by slot index of the carrier or thrower, -1 nobody (Campaign: carried with by -1 = on the saddle of a straw rider, see Straw.thief)
 * @property {number} from side whose pen it was stolen from, -1 = from the Commons @property {number} t seconds in this state
 * @property {number} golden 1 = the Golden Ram @property {number} stride @property {number} faceX
 * @property {{fx:number,fy:number,tx:number,ty:number,time:number}|null} air
 */
const PEN = [[-16, -10], [14, -12], [-14, 12], [16, 10], [0, 0], [-30, 2], [30, -2], [0, 24], [0, -24]];
const COMMONS = [[-104, -34], [-92, 46], [104, 34], [92, -46]];
const make = (id, x, y, pen) => ({ id, x, y, hx: x, hy: y, pen, state: pen < 0 ? 'loose' : 'pen', by: -1, from: -1, t: 0, golden: 0, stride: 0, faceX: 1, air: null });

export function initSheep(b) {
  let id = 0;
  if (!b.duel) {
    const p = b.field.flock; // beside the road, half way
    for (let i = 0; i < 3; i++) b.sheep.push(make(++id, p.x + [-15, 14, 1][i], p.y + [-8, -5, 13][i], 0));
    return;
  }
  for (const side of [0, 1]) for (let i = 0; i < 2; i++) {
    const p = b.field.village[side].pen;
    b.sheep.push(make(++id, p.x + PEN[i][0], p.y + PEN[i][1], side));
  }
  for (const [x, y] of COMMONS) b.sheep.push(make(++id, STONES.x + x, STONES.y + y, -1));
}
export function sheepAt(b, id) {
  for (const s of b.sheep) if (s.id === id) return s;
  return null;
}
/** How many sheep stand in the pen of this side */
export function inPen(b, side) {
  let n = 0;
  for (const s of b.sheep) if (s.state === 'pen' && s.pen === side) n++;
  return n;
}
export const penOpen = (b) => !b.warmup;
/** The hero runs there and lifts it. A flying sheep: he runs to the place where it comes down */
export function grab(b, slot, id) {
  const s = sheepAt(b, id), u = slot.unit;
  if (!s || !b.duel || slot.carry || !free(u) || s.state === 'carried') return false;
  if (s.state === 'pen' && (s.pen === slot.side || !penOpen(b))) return false;
  slot.errand = id;
  slot.lift = 0;
  u.song = 0;
  sendHero(b, slot, goal(s));
  b.emit('order', u.home, 24, { slot: slot.index });
  return true;
}
const goal = (s) => (s.air ? vec(s.air.tx, s.air.ty) : vec(s.x, s.y));
/** A neighbour who stands at the same sheep and wants it too. As long as both are there nobody can lift it */
export function tugger(b, slot) {
  const s = sheepAt(b, slot.errand);
  if (!s) return null;
  for (const o of b.slots) if (o.side !== slot.side && o.errand === slot.errand && awake(o.unit) && dist(o.unit, s) <= 34) return o.unit;
  return null;
}
/** Straight home with the sheep on the shoulders */
export function carryHome(b, slot) {
  sendHero(b, slot, b.field.village[slot.side].pen);
}
function lift(b, slot, s) {
  const stolen = s.pen === 1 - slot.side;
  b.emit(stolen ? 'stolen' : 'lift', s, 0, { slot: slot.index, side: s.pen, sheep: s.id });
  if (stolen) {
    for (const o of b.slots) if (o.side === s.pen) o.spite += RULES.spite.sheep;
    b.sides[s.pen].lost++;
    s.from = s.pen;
  }
  Object.assign(s, { state: 'carried', by: slot.index, t: 0, pen: -1, air: null });
  slot.carry = s.id;
  slot.errand = slot.lift = 0;
  slot.unit.costume = 0;
  carryHome(b, slot);
}
function deliver(b, slot, s) {
  const pen = b.field.village[slot.side].pen;
  // the first free place in the pen
  let place = PEN[0];
  for (const q of PEN) if (!b.sheep.some((o) => o !== s && o.state === 'pen' && o.pen === slot.side && Math.abs(o.hx - pen.x - q[0]) + Math.abs(o.hy - pen.y - q[1]) < 8)) {
    place = q;
    break;
  }
  const carried = slot.carry === s.id;
  b.count(slot, 'sheep');
  if (s.from === 1 - slot.side) b.count(slot, 'stolen');
  Object.assign(s, { state: 'pen', pen: slot.side, by: -1, from: -1, t: 0, air: null, x: pen.x + place[0], y: pen.y + place[1], hx: pen.x + place[0], hy: pen.y + place[1] });
  b.emit('delivered', s, 1, { slot: slot.index, side: slot.side, sheep: s.id });
  if (carried) {
    slot.carry = 0;
    if (free(slot.unit)) sendHero(b, slot, slot.unit.post); // back to his place on the road
  }
  if (s.golden) b.finish(slot.side, 'ram');
}
/** The carrier fell, was shoved or fell into the river: the sheep hops 60 u, towards the pen it came from */
export function drop(b, slot) {
  const s = slot.carry ? sheepAt(b, slot.carry) : null;
  slot.carry = slot.errand = slot.lift = 0;
  if (!s) return;
  const u = slot.unit, to = s.from >= 0 ? b.field.village[s.from].pen : vec(u.x - u.faceX * 90, u.y + (s.id % 2 ? 60 : -60)), d = Math.max(1, dist(to, u)), hop = Math.min(1, RULES.sheep.hop / d);
  hopTo(b, s, u, u.x + (to.x - u.x) * hop, u.y + (to.y - u.y) * hop, 0.45, -1);
  b.emit('drop', s, 0, { slot: slot.index, sheep: s.id });
}
function hopTo(b, s, from, x, y, time, by) {
  const p = ashore(b.field, vec(clamp(x, 30, b.field.width - 30), clamp(y, 30, b.field.height - 30)));
  Object.assign(s, { state: 'air', by, t: 0, x: from.x, y: from.y, air: { fx: from.x, fy: from.y, tx: p.x, ty: p.y, time } });
}
/** Throw towards p: to the friend who stands nearest to p, else to the nearest friend ahead, else into the own pen or just there */
export function throwSheep(b, slot, p) {
  const s = sheepAt(b, slot.carry), u = slot.unit, S = RULES.sheep;
  if (!s) return false;
  let to = p, best = 160;
  for (const pass of [0, 1]) {
    for (const o of b.slots) {
      const q = o.unit;
      if (o === slot || o.side !== slot.side || o.carry || !awake(q) || dist(q, u) > S.throw + S.catch) continue;
      const off = pass ? dist(q, u) : dist(q, p);
      if (off < best && (!pass || (q.x - u.x) * (p.x - u.x) + (q.y - u.y) * (p.y - u.y) > 0)) {
        best = off;
        to = q;
      }
    }
    if (to !== p) break;
    best = S.throw + S.catch;
  }
  const pen = b.field.village[slot.side].pen;
  if (to === p && dist(p, pen) < 70) to = pen;
  const d = Math.max(1, dist(to, u)), k = Math.min(1, S.throw / d);
  slot.carry = 0;
  hopTo(b, s, u, u.x + (to.x - u.x) * k, u.y + (to.y - u.y) * k, 0.4 + (d * k) / 500, slot.index);
  b.emit('throw', u, 0, { slot: slot.index, sheep: s.id });
  if (!u.moving) sendHero(b, slot, vec(u.x, u.y));
  else sendHero(b, slot, b.land(u) === slot.side ? u.post : vec(u.x, u.y));
  return true;
}
function flySheep(b, s) {
  const a = s.air, k = clamp(s.t / a.time);
  s.x = a.fx + (a.tx - a.fx) * k;
  s.y = a.fy + (a.ty - a.fy) * k;
  if (k < 1) return;
  const by = s.by;
  Object.assign(s, { state: 'loose', by: -1, t: 0, hx: s.x, hy: s.y, air: null });
  if (by < 0) return;
  // the nearest hero catches it, friend or not
  let near = RULES.sheep.catch, who = null;
  for (const o of b.slots) if (o.index !== by && !o.carry && awake(o.unit) && dist(o.unit, s) < near) {
    near = dist(o.unit, s);
    who = o;
  }
  if (who) {
    b.count(who, 'caught');
    b.emit('catch', s, 0, { slot: who.index, from: by, sheep: s.id });
    lift(b, who, s);
  } else if (dist(s, b.field.village[b.slots[by].side].pen) < RULES.sheep.pen) deliver(b, b.slots[by], s);
}
export function startGoldenRam(b) {
  const s = make(9, STONES.x, STONES.y, -1);
  s.golden = 1;
  b.sheep.push(s);
  b.emit('ram', s, 0);
}
/** Alone and far from the Commons for ten seconds: it trots home. Campaign: back to its flock */
export function trot(b, s) {
  s.state = 'walk';
  s.t = 0;
  if (!b.duel) return;
  s.hx = STONES.x + (s.x < STONES.x ? -100 : 100);
  s.hy = STONES.y + (s.id % 2 ? -36 : 44);
}
export function stepSheep(b) {
  for (const s of b.sheep) {
    if (s.state === 'pen') continue;
    s.t += DT;
    if (s.state === 'air') flySheep(b, s);
    else if (s.state === 'carried') {
      if (s.by < 0) continue; // on a saddle, straw.js moves it
      const slot = b.slots[s.by], u = slot.unit;
      s.x = u.x;
      s.y = u.y;
      s.faceX = u.faceX;
      if (!u.air && dist(u, b.field.village[slot.side].pen) < RULES.sheep.pen) deliver(b, slot, s);
    } else if (s.state === 'loose') {
      if (s.t > RULES.sheep.home && !s.golden && dist(s, STONES) > 150) trot(b, s);
    } else if (s.state === 'walk') {
      const dx = s.hx - s.x, dy = s.hy - s.y, d = Math.sqrt(dx * dx + dy * dy), step = Math.min(d, 34 * DT);
      if (d > 2) {
        s.x += (dx / d) * step;
        s.y += (dy / d) * step;
        s.stride += step;
        s.faceX = dx > 0 ? 1 : -1;
      } else Object.assign(s, { state: b.duel ? 'loose' : 'pen', t: 0, x: s.hx, y: s.hy, from: -1 });
    }
  }
  for (const slot of b.slots) if (slot.errand) errand(b, slot);
  if (b.purses.length) stepPurses(b);
}
function errand(b, slot) {
  const s = sheepAt(b, slot.errand), u = slot.unit;
  if (!s || u.hp <= 0 || slot.carry || s.state === 'carried' || (s.state === 'pen' && (s.pen === slot.side || !penOpen(b)))) {
    slot.errand = slot.lift = 0;
    return;
  }
  if (!awake(u)) {
    slot.lift = 0;
    return;
  }
  const flying = s.air, x = flying ? s.air.tx : s.x, y = flying ? s.air.ty : s.y, dx = x - u.x, dy = y - u.y;
  if (flying || dx * dx + dy * dy > 900) {
    const hx = u.home.x - x, hy = u.home.y - y;
    if (dx * dx + dy * dy > 900 && (!u.moving || hx * hx + hy * hy > 500)) sendHero(b, slot, vec(x, y));
    slot.lift = 0;
    return;
  }
  if (tugger(b, slot)) return;
  const theirs = s.pen === 1 - slot.side;
  if (!slot.lift && theirs && u.costume <= 0) b.emit('alarm', s, 0, { side: s.pen, slot: slot.index, sheep: s.id });
  slot.lift += DT / (theirs ? RULES.sheep.steal : RULES.sheep.lift);
  if (slot.lift >= 1) lift(b, slot, s);
}
/** Gold on the ground for the first hero who touches it */
export function addPurse(b, p, gold = RULES.purse.gold, time = RULES.purse.time) {
  const q = ashore(b.field, vec(p.x, p.y));
  b.purses.push({ id: b.id(), x: q.x, y: q.y, left: time, gold });
}
function stepPurses(b) {
  let gone = false;
  for (const p of b.purses) {
    p.left -= DT;
    for (const slot of b.slots) if (p.left > 0 && awake(slot.unit) && dist(slot.unit, p) < 28) {
      p.left = 0;
      b.pay(slot, p.gold);
      b.count(slot, 'purses');
      b.emit('purse', p, p.gold, { slot: slot.index });
    }
    if (p.left <= 0) gone = true;
  }
  if (gone) b.purses = b.purses.filter((p) => p.left > 0);
}
