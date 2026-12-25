// The garrison's bodies: walking to foe.goal, keeping distance, and carrying every started attack through to its end.
// Who attacks whom and when is decided by src/modes in the `think` hook.
import { CROWD, NET, RALLY, TOGETHER, HERO, KNOCK, LAST, rad } from '../data/tune.js';
import { FOE_KITS } from '../data/content.js';
import { MAX, NOBODY, turn, dist, angleTo } from '../protocol.js';
import { cue, say, deed, difficulty, standing, stands, walk, clearWay } from './base.js';
import { whereWas, stoodAt } from './history.js';
import { hooksOf, isGhost, ownOnly } from './live.js';
import { hurtHero, reaches, charge, chargeAll, isBig } from './hurt.js';
import { addShot, addZone } from './shots.js';
import { dropApple } from './gifts.js';

/** opts: { band, hp, goal, delay }. band = number of the group (stop index, wave), free for scripts. Returns null when the field is full. */
export function spawnFoe(world, kind, x, y, { band = 0, hp, goal = null, delay = 0 } = {}) {
  if (world.foes.length >= MAX.foes) return null;
  const kit = FOE_KITS[kind], d = difficulty(world), full = hp ?? kit.hp * d.hp;
  const foe = { id: nextFoeId(world), kind, x, y, a: 0, hp: full, hpMax: full, state: 'walk', at: world.now, until: 0, band, restUntil: world.now + 400 + delay, goal, target: NOBODY, damage: kit.damage, speed: kit.speed * d.speed, memo: {}, born: world.now, kx: 0, ky: 0, hitters: 0 };
  world.foes.push(foe);
  return foe;
}
function nextFoeId(world) {
  do world.nextId = (world.nextId % 511) + 1; while (world.foes.some((f) => f.id === world.nextId));
  return world.nextId;
}
const massOf = (foe) => (FOE_KITS[foe.kind].boss ? 0.08 : foe.kind === 'leader' ? 0.17 : FOE_KITS[foe.kind].hp >= 55 ? 0.54 : foe.kind === 'dummy' ? 0 : 1);
/** Knocks a soldier back: push is the original's impulse, KNOCK.share of it is the distance in u. */
export function knock(foe, angle, push) {
  const v = push * KNOCK.share * KNOCK.rate * massOf(foe);
  foe.kx += Math.cos(angle) * v; foe.ky += Math.sin(angle) * v;
}
/**
 * opts of the blow: { damage, angle, push, stun, by, how, quiet } how = strike1 strike2 finisher counter weapon rally gift bomb. Returns true when it hurt.
 * quiet: no `hit` cue, for blows that meet many at once. foe.hitters = bit mask of the heroes who ever hit it.
 */
export function hurtFoe(world, foe, { damage, angle = 0, push = 0, stun = 0, by = NOBODY, how = 'strike1', quiet = false, pierce = false }) {
  if (foe.hp <= 0) return false;
  const kit = FOE_KITS[foe.kind], p = how === 'finisher' ? 1 : how === 'counter' ? 2 : 0;
  const blade = how !== 'gift' && how !== 'rally' && how !== 'bomb';
  const shielded = kit.front !== undefined && blade && !pierce && foe.state !== 'stun' && foe.state !== 'broken' && Math.abs(turn(foe.a, angle + Math.PI)) < 1.1;
  if (isGhost(world)) { if (!quiet) cue(world, shielded ? 'block' : 'hit', foe, { a: angle, who: by, p, foe: foe.id }); if (stun || p) foe.reeled = world.now; return true; }
  if (shielded) damage *= kit.front;
  if (foe.state === 'broken') damage *= TOGETHER.bonus;
  if (foe.markUntil > world.now) damage *= foe.mark;
  foe.hp -= damage;
  if (by < 8 && by !== NOBODY) foe.hitters |= 1 << by;
  if (!quiet) cue(world, shielded ? 'block' : 'hit', foe, { a: angle, who: by, p, foe: foe.id });
  if (push && !shielded) knock(foe, angle, push);
  if (stun && !shielded) stunFoe(world, foe, stun);
  if (foe.hp <= 0) beaten(world, foe, by, how, angle, quiet);
  return true;
}
function beaten(world, foe, by, how, angle, quiet) {
  if (!quiet || isBig(foe)) cue(world, 'beaten', foe, { a: angle, who: by, foe: foe.id });
  const hero = world.heroes[by];
  if (isBig(foe)) chargeAll(world, RALLY.leader);
  if (hero) {
    if (!isBig(foe)) charge(hero, RALLY.foe);
    hero.deeds.beaten = (hero.deeds.beaten ?? 0) + 1;
    if (hero.deeds.beaten % 5 === 0) deed(world, hero, 'foes');
  }
  if (foe.kind !== 'shadow' && foe.kind !== 'dummy') dropApple(world, foe);
  hooksOf(world).beaten?.(world, foe, by, how);
}
/** The golden swing cannot be interrupted, and a broken guard stays broken. */
export function stunFoe(world, foe, ms) {
  if (foe.hp <= 0 || foe.state === 'broken' || foe.state === 'gold') return;
  const until = world.now + ms;
  if (foe.state === 'stun' && foe.until > until) return;
  Object.assign(foe, { state: 'stun', at: world.now, until, rush: null });
}
/**
 * The attacks a brain can start. The core does the rest: warning time, contact, reach, parry, dash, rest.
 *   foeWind   melee blow, or a rush along the angle for kinds with `charge` in their kit
 *   foeShoot  aims for `warn` ms (the line locks CROWD.flash before the shot), then one ball
 *   foeBomb   throws a bomb, the disc on the ground is full when it bursts
 *   foeGold   golden swing: wide cone. Parried by TOGETHER.heroes heroes (one if only one stands) the guard is broken
 *   foeCast   only the pose for a signature move, the script adds zones, shots and foes itself
 * With foe.target set, the wind-up follows that hero until CROWD.flash before contact, then the direction is locked.
 */
export function foeWind(world, foe, angle) { start(world, foe, 'wind', angle, FOE_KITS[foe.kind].warn); }
export function foeShoot(world, foe, angle) { start(world, foe, 'aim', angle, FOE_KITS[foe.kind].warn); }
export function foeBomb(world, foe, x, y) {
  const kit = FOE_KITS[foe.kind], blast = kit.shell?.radius ?? kit.blast ?? 79, damage = kit.shell?.damage ?? foe.damage, ms = kit.shell?.min ?? kit.warn;
  start(world, foe, 'cast', angleTo(foe, { x, y }), 500);
  const shot = addShot(world, kit.shell ? 'shell' : 'bomb', foe, { x, y }, ms);
  const zone = addZone(world, 'disc', x, y, blast, ms, { blow: { damage, push: 60 }, foes: kit.foeDamage ?? 0 });
  if (!kit.shell && shot) Object.assign(zone, { bomb: shot.id, foeR: kit.foeBlast ?? blast });
}
export function foeGold(world, foe, angle) {
  foe.memo.together = [];
  foe.memo.need = foe.memo.guard = Math.min(TOGETHER.heroes, Math.max(1, standing(world).length));
  start(world, foe, 'gold', angle, TOGETHER.contact);
}
export function foeCast(world, foe, ms, angle = foe.a) { start(world, foe, 'cast', angle, ms); }
function start(world, foe, state, a, ms, at = world.now) { Object.assign(foe, { state, a, at, until: at + ms, rush: null }); }
function rest(world, foe) { Object.assign(foe, { state: 'walk', at: world.now, until: 0, restUntil: world.now + FOE_KITS[foe.kind].rest }); }

/** Where a melee blow of this foe hurts */
export function blowArea(foe, gold = foe.state === 'gold') {
  const kit = FOE_KITS[foe.kind];
  return { x: foe.x, y: foe.y, a: foe.a, reach: (gold ? TOGETHER.reach : kit.radius + (kit.reach ?? 41)) + 6, half: gold ? rad(TOGETHER.arc) : 1.2 };
}
function foeBlow(world, foe) {
  const gold = foe.state === 'gold', contact = foe.until, area = blowArea(foe, gold);
  // Everybody who could be inside on their own screen gets a pending blow, the place is judged when their input has arrived.
  for (const hero of world.heroes) if (stands(hero) && ownOnly(world, hero) && reaches(world, hero, area, contact, hero.remote ? 45 : 0)) hurtHero(world, hero, { damage: gold ? TOGETHER.damage : foe.damage, push: gold ? 90 : 0, angle: angleTo(foe, hero), foe, gold, contact, area });
  if (gold) foe.memo.goldAt = contact;
}
/** What a parry does to the one who struck */
export function parriedFoe(world, hero, hit) {
  const { foe } = hit, away = hit.angle + Math.PI;
  if (isGhost(world)) { foe.reeled = world.now; foe.reelFor = isBig(foe) ? 630 : 970; return; }
  if (foe.hp <= 0) return;
  if (hit.rush) { const p = whereWas(world, foe, hit.contact), x = p.x, y = p.y; foe.x = x; foe.y = y; }
  stunFoe(world, foe, isBig(foe) ? COOP_STUN.leader : COOP_STUN.foe);
  knock(foe, away, 114);
}
const COOP_STUN = { foe: 970, leader: 630 };
/** A golden swing was parried by one more hero. Enough of them break the guard, everybody after that keeps it open longer. */
export function together(world, foe) {
  const m = foe.memo, need = m.need ?? 1, slots = m.together;
  if (isGhost(world) || foe.hp <= 0) return;
  m.guard = Math.max(0, need - slots.length);
  if (foe.state === 'broken') { foe.until += TOGETHER.extra; deed(world, world.heroes[slots.at(-1)], 'together'); return; }
  if (slots.length < need) return;
  const ms = need > 1 ? TOGETHER.open : TOGETHER.openAlone;
  start(world, foe, 'broken', foe.a, ms);
  cue(world, 'broken', foe, { foe: foe.id });
  say(world, 'together', { slots: [...slots], ms, x: Math.round(foe.x), y: Math.round(foe.y) });
  for (const slot of slots) if (need > 1) deed(world, world.heroes[slot], 'together');
}

// -------------------------------------------------------------------------------------------------------------------- step

/** A running soldier touches heroes along the way. People elsewhere are tested a moment later, at the time of their own screen. */
function rushTouches(world, foe) {
  const rush = foe.rush, now = world.now, kit = FOE_KITS[foe.kind], near = kit.radius + HERO.radius + 8;
  for (const hero of world.heroes) {
    if (!stands(hero) || !ownOnly(world, hero) || rush.touched.includes(hero.slot)) continue;
    const t = hero.remote ? Math.min(now, Math.max(hero.input.t, now - NET.hold)) : now;
    if (t < rush.at || t > rush.end) continue;
    const p = whereWas(world, foe, t), x = p.x, y = p.y, h = stoodAt(world, hero, t);
    if (Math.hypot(h.x - x, h.y - y) >= near) continue;
    rush.touched.push(hero.slot);
    hurtHero(world, hero, { damage: foe.damage, push: 40, angle: foe.a, foe, contact: t, rush: true });
  }
}
/** Private world: puppets from the screen. Only their blows on the own hero are played, for an instant answer to a parry. */
export function stepPuppets(world) {
  for (const foe of world.foes) {
    if (foe.state === 'charge') { foe.rush ??= { at: 0, end: 1e15, touched: [] }; rushTouches(world, foe); continue; }
    foe.rush = null;
    if ((foe.state === 'wind' && !FOE_KITS[foe.kind].charge) || foe.state === 'gold') { if (world.now >= foe.until && foe.blown !== foe.until && world.now - foe.until < 200) { foe.blown = foe.until; foeBlow(world, foe); } }
  }
}
export function stepFoe(world, foe, dt) {
  const now = world.now, kit = FOE_KITS[foe.kind];
  if (foe.hp <= 0) return;
  if (foe.kx || foe.ky) {
    walk(world, foe, foe.kx * dt, foe.ky * dt, kit.radius);
    const k = Math.exp(-KNOCK.rate * dt);
    foe.kx *= k; foe.ky *= k;
    if (Math.abs(foe.kx) + Math.abs(foe.ky) < 4) foe.kx = foe.ky = 0;
  }
  if (foe.rush) {
    if (foe.state === 'charge') {
      const left = Math.min(dt, Math.max(0, (foe.until - now) / 1000 + dt)), bumped = walk(world, foe, Math.cos(foe.a) * kit.charge.speed * left, Math.sin(foe.a) * kit.charge.speed * left, kit.radius);
      rushTouches(world, foe);
      if (foe.state === 'charge' && (bumped || now >= foe.until)) { foe.rush.end = now; rest(world, foe); }
      return;
    }
    if (now > foe.rush.end + NET.hold) foe.rush = null; else rushTouches(world, foe);
  }
  const busy = foe.state !== 'walk';
  if (busy && now >= foe.until) {
    if (foe.state === 'stun' || foe.state === 'broken') Object.assign(foe, { state: 'walk', at: now, until: 0 });
    else if (foe.state === 'wind' && kit.charge) { const at = foe.until; start(world, foe, 'charge', foe.a, kit.charge.time, at); foe.rush = { at, end: 1e15, touched: [] }; return; }
    else if (foe.state === 'wind' || foe.state === 'gold') { foeBlow(world, foe); cue(world, 'swing', foe, { a: foe.a, foe: foe.id }); if (foe.state === 'wind' || foe.state === 'gold') rest(world, foe); } // a parry has already put it into stun or broken
    else if (foe.state === 'aim') foeFire(world, foe);
    else if (foe.state === 'cast') rest(world, foe);
  }
  if (foe.state !== 'walk') { if (foe.state === 'wind' || foe.state === 'aim' || foe.state === 'gold') track(world, foe, dt); return; }
  if (foe.kind === 'dummy') { think(world, foe); return; }
  const last = world.run && now < (world.run.awe ?? 0) ? world.heroes[world.run.last] : null;
  if (last) { // the Last Hero stands alone: they step back
    const a = angleTo(last, foe);
    foe.a = a + Math.PI;
    if (dist(last, foe) < 260) walk(world, foe, Math.cos(a) * foe.speed * 0.8 * dt, Math.sin(a) * foe.speed * 0.8 * dt, kit.radius);
    return;
  }
  think(world, foe);
  if (foe.state !== 'walk') return;
  stride(world, foe, kit, dt);
}
function think(world, foe) { if (world.now >= (foe.thinkAt ?? 0)) { foe.thinkAt = world.now + CROWD.think; hooksOf(world).think?.(world, foe, CROWD.think / 1000); } }
/** Turn after the target while the diamond is still white */
function track(world, foe, dt) {
  const hero = world.heroes[foe.target];
  if (!hero || !stands(hero) || foe.until - world.now < CROWD.flash) return;
  const want = turn(foe.a, angleTo(foe, hero)), most = (foe.state === 'gold' ? 1.2 : 3) * dt;
  foe.a += Math.max(-most, Math.min(most, want));
}
function stride(world, foe, kit, dt) {
  const to = foe.goal;
  let x = 0, y = 0;
  if (to) {
    const d = dist(foe, to);
    if (d >= 4) { foe.a = angleTo(foe, to); const s = Math.min(1, d / 14); x = Math.cos(foe.a) * s; y = Math.sin(foe.a) * s; }
    else if (world.heroes[foe.target] && stands(world.heroes[foe.target])) foe.a = angleTo(foe, world.heroes[foe.target]);
  }
  const moving = x || y;
  for (const other of world.foes) {
    const dx = foe.x - other.x, dy = foe.y - other.y;
    if (dx > 40 || dx < -40 || dy > 40 || dy < -40 || other === foe) continue;
    const d2 = dx * dx + dy * dy, near = kit.radius + FOE_KITS[other.kind].radius + 7;
    if (d2 >= near * near) continue;
    const d = Math.sqrt(d2) || 1, f = (1 - d / near) * (moving ? 1.6 : 1);
    x += (d2 > 0.01 ? dx / d : foe.id % 2 ? 1 : -1) * f; y += (d2 > 0.01 ? dy / d : 0.3) * f;
  }
  for (const h of world.heroes) if (stands(h) && h.act !== 'fly' && h.act !== 'dash') { // nobody stands inside a hero
    const dx = foe.x - h.x, dy = foe.y - h.y, near = kit.radius + HERO.radius + 5, d2 = dx * dx + dy * dy;
    if (d2 < near * near) { const d = Math.sqrt(d2) || 1, f = 2.4 * (1 - d / near) + 0.4; x += (dx / d) * f; y += (dy / d) * f; }
  }
  if (!x && !y) return;
  const m = Math.hypot(x, y), k = m > 1.3 ? 1.3 / m : 1;
  walk(world, foe, x * k * foe.speed * dt, y * k * foe.speed * dt, kit.radius);
}
function foeFire(world, foe) {
  const kit = FOE_KITS[foe.kind], x = foe.x + Math.cos(foe.a) * 16, y = foe.y + Math.sin(foe.a) * 16, far = clearWay(world, x, y, foe.a, kit.range);
  addShot(world, 'ball', { x, y }, { x: x + Math.cos(foe.a) * far, y: y + Math.sin(foe.a) * far }, (far / kit.shot) * 1000, { blow: { damage: foe.damage, foe } });
  cue(world, 'shot', foe, { a: foe.a, foe: foe.id });
  rest(world, foe);
}
export { LAST };
