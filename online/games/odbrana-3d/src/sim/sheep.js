// Sheep: graze, get stolen, carried home, thrown. Also purses on the ground and the Golden Ram.
import { DT, clamp, dist, vec } from './math.js';
import { RULES } from './data.js';
import { STONES } from './maps.js';
import { sendHero, spot } from './friends.js';

/**
 * @typedef {object} Sheep
 * @property {number} id 1..9 @property {number} x @property {number} y @property {number} hx @property {number} hy place where it grazes
 * @property {number} pen -1 Commons, 0 or 1 = belongs to this side right now @property {'pen'|'loose'|'lift'|'carried'|'air'|'walk'} state
 * @property {number} by slot index, -1 nobody @property {number} t seconds in this state @property {number} golden 1 = the Golden Ram @property {number} stride @property {number} faceX
 * @property {{fx:number,fy:number,tx:number,ty:number,time:number}|null} air
 */
const PEN = [[-16, -10], [14, -12], [-14, 12], [16, 10], [0, 0], [-30, 2], [30, -2], [0, 24], [0, -24]];
const COMMONS = [[-104, -34], [-92, 46], [104, 34], [92, -46]];
const make = (id, x, y, pen) => ({ id, x, y, hx: x, hy: y, pen, state: pen < 0 ? 'loose' : 'pen', by: -1, t: 0, golden: 0, stride: 0, faceX: 1, air: null });

export function initSheep(b) {
  let id = 0;
  if (!b.duel) {
    const p = b.field.village[0].pen; // the flock beside the road at 55% of the way
    for (let i = 0; i < 3; i++) b.sheep.push(make(++id, p.x + PEN[i][0] * 1.4, p.y + 34 + PEN[i][1], 0));
    return;
  }
  for (const side of [0, 1]) for (let i = 0; i < 2; i++) {
    const p = b.field.village[side].pen;
    b.sheep.push(make(++id, p.x + PEN[i][0], p.y + PEN[i][1], side));
  }
  for (const [x, y] of COMMONS) b.sheep.push(make(++id, STONES.x + x, STONES.y + y, -1));
}
export const sheepAt = (b, id) => b.sheep.find((s) => s.id === id);
export function paySheep(b, side) {
  let n = 0;
  for (const s of b.sheep) if (s.state === 'pen' && s.pen === side) n++;
  if (n) b.payAll(side, n * RULES.sheep.pay);
}
export const penOpen = (b) => !b.warmup;
/** The hero runs there and lifts it */
export function grab(b, slot, id) {
  const s = sheepAt(b, id), u = slot.unit;
  if (!s || !b.duel || slot.carry || u.hp <= 0 || u.air || s.state === 'carried' || s.state === 'air') return false;
  if (s.state === 'pen' && (s.pen === slot.side || !penOpen(b))) return false;
  slot.errand = id;
  sendHero(b, slot, vec(s.x, s.y));
  b.emit('order', s, 24, { slot: slot.index });
  return true;
}
function lift(b, slot, s) {
  const u = slot.unit, stolen = s.pen === 1 - slot.side;
  if (stolen) b.emit('stolen', s, 0, { slot: slot.index, side: s.pen, sheep: s.id });
  else b.emit('lift', s, 0, { slot: slot.index, sheep: s.id });
  if (stolen) for (const o of b.slots) if (o.side === s.pen) o.spite += RULES.spite.sheep;
  Object.assign(s, { state: 'carried', by: slot.index, t: 0 });
  s.from = stolen ? s.pen : -1;
  s.pen = -1;
  slot.carry = s.id;
  slot.errand = 0;
  u.costume = 0;
  const pen = b.field.village[slot.side].pen;
  sendHero(b, slot, spot(b, pen));
  u.home = vec(pen.x, pen.y);
}
function deliver(b, slot, s) {
  const pen = b.field.village[slot.side].pen;
  let n = 0;
  for (const o of b.sheep) if (o.state === 'pen' && o.pen === slot.side) n++;
  const [x, y] = PEN[n % PEN.length];
  Object.assign(s, { state: 'pen', pen: slot.side, by: -1, t: 0, x: pen.x + x, y: pen.y + y, hx: pen.x + x, hy: pen.y + y });
  slot.carry = 0;
  b.count(slot, 'stolen');
  b.emit('delivered', s, 1, { slot: slot.index, side: slot.side, sheep: s.id });
  if (s.golden) b.finish(slot.side, 'ram');
}
/** The carrier fell or was shoved: the sheep hops away */
export function drop(b, slot) {
  const s = slot.carry ? sheepAt(b, slot.carry) : null;
  slot.carry = 0;
  slot.errand = 0;
  if (!s) return;
  const u = slot.unit, away = slot.side ? 1 : -1, to = vec(clamp(u.x + away * RULES.sheep.hop * 0.8, 30, b.field.width - 30), clamp(u.y + (s.id % 2 ? 1 : -1) * RULES.sheep.hop * 0.6, 30, b.field.height - 30));
  Object.assign(s, { state: 'air', by: -1, t: 0, x: u.x, y: u.y, air: { fx: u.x, fy: u.y, tx: to.x, ty: to.y, time: 0.45 } });
  b.emit('drop', s, 0, { slot: slot.index, sheep: s.id });
}
/** Throw towards p, a friend near the landing spot catches it */
export function throwSheep(b, slot, p) {
  const s = sheepAt(b, slot.carry), u = slot.unit;
  if (!s) return false;
  let to = p, best = Infinity;
  for (const o of b.slots) {
    const d = dist(o.unit, u);
    if (o === slot || o.side !== slot.side || o.unit.hp <= 0 || d > RULES.sheep.throw + 60) continue;
    const off = dist(o.unit, p);
    if (off < best && off < 160) {
      best = off;
      to = vec(o.unit.x, o.unit.y);
    }
  }
  const d = Math.max(1, dist(to, u)), k = Math.min(1, RULES.sheep.throw / d);
  slot.carry = 0;
  Object.assign(s, { state: 'air', by: slot.index, t: 0, x: u.x, y: u.y, air: { fx: u.x, fy: u.y, tx: clamp(u.x + (to.x - u.x) * k, 30, b.field.width - 30), ty: clamp(u.y + (to.y - u.y) * k, 30, b.field.height - 30), time: 0.4 + (d * k) / 500 } });
  b.emit('throw', u, 0, { slot: slot.index, sheep: s.id });
  return true;
}
function flySheep(b, s) {
  const a = s.air, k = clamp(s.t / a.time);
  s.x = a.fx + (a.tx - a.fx) * k;
  s.y = a.fy + (a.ty - a.fy) * k;
  if (k < 1) return;
  s.air = null;
  const by = s.by;
  Object.assign(s, { state: 'loose', by: -1, t: 0, hx: s.x, hy: s.y });
  if (by < 0) return;
  for (const o of b.slots) if (o.index !== by && o.unit.hp > 0 && !o.unit.air && !o.carry && dist(o.unit, s) < RULES.sheep.catch) {
    b.count(o, 'caught');
    b.emit('catch', s, 0, { slot: o.index, from: by, sheep: s.id });
    lift(b, o, s);
    return;
  }
}
export function startGoldenRam(b) {
  const s = make(9, STONES.x, STONES.y, -1);
  s.golden = 1;
  b.sheep.push(s);
  b.emit('ram', s, 0);
}
export function stepSheep(b) {
  for (const s of b.sheep) {
    s.t += DT;
    if (s.state === 'air') flySheep(b, s);
    else if (s.state === 'carried') {
      const slot = b.slots[s.by], u = slot.unit;
      s.x = u.x;
      s.y = u.y;
      s.faceX = u.faceX;
      if (dist(u, b.field.village[slot.side].pen) < 40) deliver(b, slot, s);
    } else if (s.state === 'loose' && s.t > RULES.sheep.home && dist(s, STONES) > 150) s.state = 'walk';
    else if (s.state === 'walk') {
      const d = dist(s, STONES), step = 34 * DT;
      s.x += ((STONES.x - s.x) / d) * step;
      s.y += ((STONES.y - s.y) / d) * step;
      s.stride += step;
      s.faceX = STONES.x > s.x ? 1 : -1;
      if (d < 120) Object.assign(s, { state: 'loose', t: 0, hx: s.x, hy: s.y });
    }
  }
  for (const slot of b.slots) {
    if (!slot.errand) continue;
    const s = sheepAt(b, slot.errand), u = slot.unit;
    if (!s || u.hp <= 0 || slot.carry || s.state === 'carried' || (s.state === 'pen' && s.pen === slot.side)) {
      slot.errand = 0;
      slot.lift = 0;
      continue;
    }
    if (dist(u, s) > 30) {
      if (!u.moving && !u.air) sendHero(b, slot, vec(s.x, s.y));
      slot.lift = 0;
      continue;
    }
    const theirs = s.pen === 1 - slot.side;
    if (!slot.lift && theirs) b.emit('alarm', s, 0, { side: s.pen, slot: slot.index, sheep: s.id });
    slot.lift = (slot.lift ?? 0) + DT / (theirs ? RULES.sheep.steal : RULES.sheep.lift);
    if (slot.lift >= 1) {
      slot.lift = 0;
      lift(b, slot, s);
    }
  }
  if (b.purses.length) stepPurses(b);
}
function stepPurses(b) {
  for (const p of b.purses) {
    p.left -= DT;
    for (const slot of b.slots) if (p.left > 0 && slot.unit.hp > 0 && dist(slot.unit, p) < 26) {
      p.left = 0;
      b.pay(slot, RULES.purse.gold);
      b.emit('purse', p, RULES.purse.gold, { slot: slot.index });
    }
  }
  b.purses = b.purses.filter((p) => p.left > 0);
}
