// What a hero does on command: ability, Shove, Cheer.
import { DT, dist, vec } from './math.js';
import { HEROES, PERKS, RULES } from './data.js';
import { damage } from './straw.js';
import { launch } from './friends.js';
import { throwSheep } from './sheep.js';
import { addActor } from './pranks.js';

/** Clocks of one player */
export function stepHero(b, slot) {
  for (const key of ['shove', 'skill', 'cheer', 'hat', 'hatWait'])
    if (slot[key] > 0 && (slot[key] = Math.max(0, slot[key] - DT)) === 0 && key === 'skill') b.emit('skillready', slot.unit, 0, { slot: slot.index });
  const u = slot.unit;
  if (u.song <= 0 || u.hp <= 0) return;
  // The Long Song: everybody near him stops to listen
  for (const e of b.enemies) if (e.side === slot.side && e.hp > 0 && dist(e, u) < 130) e.stun = Math.max(e.stun, 0.1);
  for (const o of b.slots) if (o.side !== slot.side && o.unit.hp > 0 && !o.unit.air && dist(o.unit, u) < 130) o.unit.dazed = Math.max(o.unit.dazed, 0.1);
}
const quick = (b, slot) => (b.perk(slot, 'herald') ? 0.8 : 1);
export const skillWait = (b, slot) => HEROES[slot.hero].wait * quick(b, slot);
export const shoveWait = (b, slot) => RULES.shove.wait * quick(b, slot);
const awake = (u) => u.hp > 0 && !u.air && u.dazed <= 0 && u.swim <= 0 && u.bees <= 0;

/** p: where the player pointed, only Big Pot and Heave use it */
export function useSkill(b, slot, p) {
  const u = slot.unit;
  if (slot.skill > 0 || !awake(u) || b.mode === 'plan') return false;
  const own = b.enemies.filter((e) => e.side === slot.side && e.hp > 0), friends = b.friends.filter((f) => f.side === slot.side);
  const heal = (share) => {
    for (const f of friends) if (f.hp > 0) {
      f.hp = Math.min(f.max, f.hp + f.max * share);
      b.emit('heal', f, 0);
    }
  };
  switch (HEROES[slot.hero].id) {
    case 'vuk':
      for (const f of friends) if (f.role === 'hero') f.rush = 7;
      heal(0.38);
      break;
    case 'jela': {
      for (const f of friends) if (f.hp <= 0) f.ready = b.time;
      heal(0.68);
      const side = b.side(slot);
      side.hearts = Math.min(side.max, side.hearts + (b.duel ? 1 : 2));
      break;
    }
    case 'novak':
      for (const e of own) {
        e.stun = Math.max(e.stun, e.kind === 'chief' ? 1.6 : 3);
        b.emit('frost', e, 0);
      }
      break;
    case 'milica':
      for (const e of own.sort((x, y) => y.hp - x.hp || x.id - y.id).slice(0, 7)) {
        b.emit('falcon', u, 0, { tx: e.x, ty: e.y });
        damage(b, e, 140 * b.might, null, slot.index);
      }
      break;
    case 'stana': {
      const at = b.onRoad(dist(p, u) < 200 ? p : u, slot.side);
      addActor(b, 'pot', { side: slot.side, by: slot.index, x: at.x, y: at.y, left: 8, n: 6 });
      break;
    }
    case 'mirko':
      u.song = 4;
      u.moving = false;
      u.home = vec(u.x, u.y);
      break;
    case 'bogdan':
      if (!heave(b, slot, p)) return false;
      break;
    case 'luka': {
      const road = b.roadsOf(slot.side)[0];
      for (let i = 0; i < 6; i++) addActor(b, 'ram', { side: slot.side, by: slot.index, road, d: b.field.roads[road].length - 10 + i * 26, lane: i % 2 ? 9 : -9, left: 30 });
      break;
    }
  }
  slot.skill = skillWait(b, slot);
  b.emit('skill', u, 127, { slot: slot.index, hero: slot.hero });
  return true;
}
function heave(b, slot, p) {
  const u = slot.unit;
  let best = 70, who = null;
  for (const f of b.friends) if (f.role === 'hero' && f !== u && f.hp > 0 && !f.air && dist(f, u) < best) {
    best = dist(f, u);
    who = f;
  }
  const d = Math.max(1, dist(p, u)), k = Math.min(1, 420 / d), to = vec(u.x + (p.x - u.x) * k, u.y + (p.y - u.y) * k);
  if (who) {
    launch(b, who, to, 0.55 + Math.min(d, 420) / 700, who.side === slot.side ? 0 : 1.2);
    if (who.side === slot.side) addActor(b, 'crash', { side: slot.side, by: slot.index, x: to.x, y: to.y, left: 0.55 + Math.min(d, 420) / 700 });
  } else addActor(b, 'crash', { side: slot.side, by: slot.index, x: to.x, y: to.y, left: 0.7, n: 1 });
  return true;
}

/** Shove towards p. With a sheep on the shoulders it is a throw. */
export function shove(b, slot, p) {
  const u = slot.unit, S = RULES.shove;
  if (!awake(u)) return false;
  if (slot.carry) return throwSheep(b, slot, p);
  if (slot.shove > 0) return false;
  let d = dist(p, u);
  const dir = d < 4 ? vec(slot.side ? -1 : 1, 0) : vec((p.x - u.x) / d, (p.y - u.y) / d);
  if (dir.x) u.faceX = dir.x;
  u.faceY = dir.y;
  let n = 0;
  for (const e of b.enemies.filter((x) => x.hp > 0 && dist(x, u) < S.radius).sort((x, y) => dist(x, u) - dist(y, u) || x.id - y.id).slice(0, S.units)) {
    b.pushStraw(e, e.kind === 'chief' ? S.push / 2 : S.push, S.stun);
    n++;
  }
  for (const o of b.slots) {
    const f = o.unit;
    if (o === slot || f.hp <= 0 || f.air || dist(f, u) > S.radius) continue;
    const ally = o.side === slot.side, far = ally ? S.friend : S.hero;
    if (ally && (f.x - u.x) * dir.x + (f.y - u.y) * dir.y < 0) continue; // friends behind me stay
    d = Math.max(1, dist(f, u));
    launch(b, f, vec(f.x + ((f.x - u.x) / d + dir.x) * far * 0.5, f.y + ((f.y - u.y) / d + dir.y) * far * 0.5), ally ? 0.35 : 0.6);
    if (!ally) b.shaken(o, slot);
    n++;
  }
  slot.shove = shoveWait(b, slot);
  u.costume = 0;
  b.emit('shove', u, n, { slot: slot.index, tx: u.x + dir.x * S.radius, ty: u.y + dir.y * S.radius });
  return true;
}

/** Cheer a building of the own side. Two people within 1.5 s = Oro */
export function cheer(b, slot, base) {
  const C = RULES.cheer;
  if (base.side !== slot.side || slot.cheer > 0) return false;
  slot.cheer = C.wait;
  if (base.cheerBy !== slot.index && base.cheerBy >= 0 && b.time - base.cheerAt <= C.together) {
    base.oro = C.oroTime;
    b.count(slot, 'oros');
    b.count(base.cheerBy, 'oros');
    b.emit('oro', base, 0, { slot: slot.index, with: base.cheerBy, pad: base.index });
    base.cheerBy = -1;
    return true;
  }
  base.cheer = C.time;
  base.cheerBy = slot.index;
  base.cheerAt = b.time;
  b.emit('cheer', base, 0, { slot: slot.index, pad: base.index });
  return true;
}
export { PERKS };
