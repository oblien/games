import { guns } from './combat.js';
import { mounted, release } from './kinetics.js';
import { down, restore } from './rescue.js';
import { changedCover } from './navigation.js';
import { HUNT } from './island-field.js';

export const alive = (s) => s.players.filter((p) => p.hp > 0);
export const winning = (s) => s.winner !== null;
export function event(s, ...values) {
  s.events.push([++s.seq, ...values]);
  if (s.events.length > 7) s.events.shift();
}
export function earn(s, p, id) {
  const fresh = !(p.bonds & (1 << id));
  // Every ranger starts PvP grounded. A relic opens the shared journal's
  // elements as well as a fresh roll, without granting an early shield.
  p.bonds |= (1 << id) | s.archive;
  p.rest = 0;
  if (!mounted(p)) p.element = id;
  if (fresh) event(s, 'bond', p.index, id);
}
export function hitCover(s, object, amount) {
  if (!object?.hp) return;
  object.hp = Math.max(0, object.hp - amount);
  if (!object.hp) {
    changedCover(s.field, object);
    event(
      s,
      'break',
      Math.round(object.x * 10),
      Math.round((object.y + 1) * 10),
      Math.round(object.z * 10),
    );
    // Reserved loot slots make opened caches reproducible for late joiners.
    if (object.index !== undefined) s.loot[s.cacheStart + object.index].gone = false;
  }
}
export function defeat(s, p, attacker, gun) {
  if (p.rank) return;
  if (mounted(p)) release(p);
  p.hp = p.armor = p.heal = p.reload = p.cut = 0;
  p.attacker = attacker?.index ?? -1;
  p.cause = gun;
  down(s, p, gun);
  const remaining = alive(s);
  p.rank = 1 + remaining.length;
  if (s.duos && !remaining.some((q) => q.team === p.team)) {
    const rank = 1 + new Set(remaining.map((q) => q.team)).size;
    for (const q of s.players) if (q.team === p.team) q.rank = rank;
  }
  const credit = attacker && attacker !== p;
  const armor = credit ? Math.min(15, 75 - attacker.armor) : 0;
  event(s, 'out', p.index, attacker?.index ?? -1, gun, armor);
  if (credit) {
    attacker.kills++;
    attacker.armor += armor;
    if (s.field.island) {
      attacker.energy = Math.min(100, attacker.energy + 25);
      // Announce a new dragon after the KO, so its ride prompt stays visible.
      if (attacker.kills % 2 === 0) earn(s, attacker, (s.seed + attacker.index + attacker.kills / 2) % 3);
    }
  }
  if (s.mode !== HUNT && !p.dropped) {
    p.dropped = true;
    s.loot.push({ x: p.x, z: p.z, y: s.field.ground(p.x, p.z), k: 6, gone: false });
  }
}
function killDragon(s, p) {
  const b = s.boss;
  b.hp = 0;
  b.attack = null;
  b.died = s.time;
  s.cleared++;
  const hunt = s.mode === HUNT;
  for (const a of s.players) {
    // Share permanent credit for a substantial assist even if another
    // team lands the last shot. Only the winning side gets combat buffs.
    const assisted = (b.credit?.get(a.id) || 0) * 4 >= b.maxHP;
    if (!a.bot && a.id && (assisted || a.team === p.team)) {
      s.rewards |= 1 << b.id;
      a.earned = (a.earned || 0) | (1 << b.id);
    }
    if (a.team !== p.team) continue;
    if (hunt && !a.hp && a.id) {
      const spot = s.field.clearPoint(p.x + ((a.index % 3) - 1) * 3, p.z + 2.7, 1);
      restore(a, spot.x, s.field.ground(spot.x, spot.z), spot.z, 50);
    }
    if (!a.hp) continue;
    earn(s, a, b.id);
    a.armor = Math.min(75, a.armor + (hunt ? [35, 18, 14][s.level] : 35));
    a.hp = Math.min(100, a.hp + (hunt ? [25, 13, 9][s.level] : 25));
    a.energy = 100;
    for (const slot of a.bag) slot.stock = Math.min(260, slot.stock + guns[slot.id].mag * 2);
  }
  event(s, 'slain', p.index, b.id, s.cleared);
}
export function hurt(s, p, q, power, gun, head = false) {
  if (q.hp <= 0) return;
  if (q === s.boss) {
    if (!p || !p.hp) return;
    const amount = Math.min(q.hp, power);
    q.hp -= amount;
    if (!p.bot && p.id) {
      q.credit ??= new Map();
      q.credit.set(p.id, (q.credit.get(p.id) || 0) + amount);
    }
    p.damage += amount;
    if (!q.attack) q.target = p.index;
    q.enraged = true;
    q.flinch = s.time;
    if (head) q.weakHits++;
    event(s, 'hit', p.index, 12, amount, +head);
    if (q.hp <= 0) killDragon(s, p);
    return;
  }
  const pierce = gun === -1;
  const wing = !pierce && mounted(q) ? Math.min(power, q.wingHP) : 0;
  if (wing) {
    q.wingHP -= wing;
    if (!q.wingHP) {
      release(q);
      event(s, 'fall', q.index, q.element);
    }
  }
  const armor = q.armor;
  const absorb = pierce ? 0 : Math.min(q.armor, Math.ceil((power - wing) * 0.68));
  q.armor -= absorb;
  if (q.rescuing && power > 0) {
    q.heal = 0;
    q.rescuing = false;
  }
  if ((p && p !== q) || gun <= -4) {
    const n = Math.min(power, q.hp + absorb + wing);
    if (p) p.damage += n;
    q.lastHurt = s.time;
    q.attacker = p?.index ?? -1;
    q.heal = 0;
    q.rescuing = false;
    event(s, 'hit', p?.index ?? 12, q.index, n, +head + 2 * Number(armor > 0 && !q.armor));
  }
  q.hp -= power - absorb - wing;
  if (q.hp <= 0) defeat(s, q, p, gun);
}
