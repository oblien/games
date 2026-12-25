// Where a button without a target points at. Pure, tested in Node.
import { HEROES, RULES } from '../sim/data.js';
import { dist, vec } from '../sim/math.js';

/** Shove towards the nearest straw man or rival hero, else towards the neighbours. pointer: map point of the mouse, wins when it is close to the hero */
export function shoveAt(b, me, pointer = null) {
  const u = me.unit, near = (list) => list.filter((x) => x.hp > 0 && !x.air && dist(x, u) < RULES.shove.radius + 20).sort((x, y) => dist(x, u) - dist(y, u))[0];
  if (pointer && dist(pointer, u) < 260 && dist(pointer, u) > 8) return pointer;
  const foe = near(b.duel ? b.slots.filter((s) => s.side !== me.side).map((s) => s.unit) : []) ?? near(b.enemies.filter((e) => e.side === me.side));
  if (foe) return vec(foe.x, foe.y);
  const step = b.duel ? (me.side ? -60 : 60) : -(u.faceX || 1) * 60;
  return vec(u.x + step, u.y);
}
/** Throw the sheep to the friend who is closest to the own pen and in reach, else towards the pen */
export function throwAt(b, me, pointer = null) {
  const u = me.unit, pen = b.field.village[me.side].pen;
  if (pointer && dist(pointer, u) < RULES.sheep.throw + 120 && dist(pointer, u) > 30) return pointer;
  const mate = b.slots.filter((s) => s !== me && s.side === me.side && s.unit.hp > 0 && !s.carry && dist(s.unit, u) < RULES.sheep.throw + 40 && dist(s.unit, pen) < dist(u, pen) - 30).sort((x, y) => dist(x.unit, pen) - dist(y.unit, pen))[0];
  return mate ? vec(mate.unit.x, mate.unit.y) : vec(pen.x, pen.y);
}
/** The thickest group of straw on my road: default place of Rockfall, Recruits and the abilities */
export function crowdAt(b, me, radius = 90) {
  let best = null, value = 0;
  const list = b.enemies.filter((e) => e.side === me.side && e.hp > 0);
  for (const e of list) {
    let n = 0;
    for (const o of list) if (dist(o, e) < radius) n += o.kind === 'chief' ? 4 : 1;
    if (n > value || (n === value && best && e.remaining < best.remaining)) (best = e), (value = n);
  }
  return best ? vec(best.x, best.y) : null;
}
/** Does the ability of this hero need a point? */
export const needsPoint = (me) => HEROES[me.hero].aim === 1;
/** Clamp a map point to what cleanCommand accepts */
export const legal = (b, p) => vec(Math.max(0, Math.min(b.field.width, Math.round(p.x))), Math.max(0, Math.min(b.field.height, Math.round(p.y))));
