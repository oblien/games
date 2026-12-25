// Everything that flies or lies on the ground: balls, fans, long shots, bombs, cabbages, danger shapes, burning ground. And the three weapons.
import { NET, HERO, DUEL, BOOST, rad } from '../data/tune.js';
import { FOE_KITS } from '../data/content.js';
import { MAX, NOBODY, TAU, turn, dist, angleTo } from '../protocol.js';
import { cue, stands, clearWay, say } from './base.js';
import { arcOf, clockOf, isRival, kitOf, mightOf, reachOf, weaponOf, inChalk } from './power.js';
import { whereWas, stoodAt } from './history.js';
import { hooksOf, isGhost, ownOnly } from './live.js';
import { hurtHero, isBig } from './hurt.js';
import { hurtFoe } from './foes.js';
import { woke } from './gifts.js';
import { shoveHero } from './move.js';
import { landThing } from './things.js';

const STRAIGHT = new Set(['ball', 'pistol', 'rifle']);

const freeId = (list, last, n) => { for (let i = 1; i < n; i++) { const id = (last + i) % n; if (!list.some((o) => o.id === id)) return id; } return last; };
/**
 * Area on the ground that fills up until `ms` from now. blow = what happens to heroes inside when it is full.
 * @param {{a?:number, len?:number, blow?:{damage:number, push?:number}|null, foes?:number, tag?:string, tick?:object}} opts foes = damage to foes inside.
 *   shock: a ring that grows to r, whoever it passes is hit unless dashing. lane: rectangle from x, y along a. slam: cone.
 *   tick: { every, damage, by } hurts foes inside again and again (burning ground of a hero)
 */
export function addZone(world, kind, x, y, r, ms, { a = 0, len = 0, blow = null, foes = 0, tag = '', tick = null } = {}) {
  if (world.zones.length >= MAX.zones) { // never over the limit: old fire and marks go first
    const i = Math.max(0, world.zones.findIndex((z) => !z.blow));
    world.zones.splice(i, 1);
  }
  world.zoneId = freeId(world.zones, world.zoneId ?? 0, 64);
  const zone = { id: world.zoneId, kind, x, y, r, a, len, at: world.now, until: world.now + ms, blow, foes, tag, tick };
  world.zones.push(zone);
  return zone;
}
/**
 * Straight or thrown flight from one point to another. kind of SHOTS, by = slot or NOBODY. blow lands on heroes near the end point (cabbage, bomb) or on the way (ball).
 * hit = what a hero's shot does to foes on the way: { damage, pierce, stun, push, burst, bounce, lag }
 */
export function addShot(world, kind, from, to, ms, { by = NOBODY, blow = null, thing = 0, hit = null } = {}) {
  if (world.shots.length >= MAX.shots) { const i = world.shots.findIndex((s) => s.kind === 'pistol' && !s.thing); world.shots.splice(Math.max(0, i), 1); }
  world.shotId = freeId(world.shots, world.shotId ?? 0, 128);
  const shot = { id: world.shotId, kind, by, x: from.x, y: from.y, tx: to.x, ty: to.y, at: world.now, until: world.now + Math.max(1, ms), blow, thing, hit, skip: [], seen: world.now, tested: {} };
  world.shots.push(shot);
  return shot;
}
export const shotAt = (s, t) => { const k = Math.min(1, Math.max(0, (t - s.at) / (s.until - s.at))); return { x: s.x + (s.tx - s.x) * k, y: s.y + (s.ty - s.y) * k }; };
/** Distance from point p to the way a-b, and how far along it (0 to 1) */
function passes(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy, k = l2 ? Math.min(1, Math.max(0, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2)) : 0;
  return { d: Math.hypot(p.x - a.x - dx * k, p.y - a.y - dy * k), k };
}

// ----------------------------------------------------------------------------------------------------------------------- zones

export function inZone(zone, p, pad = 0) {
  const dx = p.x - zone.x, dy = p.y - zone.y;
  if (zone.kind === 'lane') { const along = dx * Math.cos(zone.a) + dy * Math.sin(zone.a), side = Math.abs(dy * Math.cos(zone.a) - dx * Math.sin(zone.a)); return along >= -pad && along <= zone.len + pad && side <= zone.r + pad; }
  const d = Math.hypot(dx, dy);
  if (zone.kind === 'slam') return d <= zone.r + pad && Math.abs(turn(zone.a, Math.atan2(dy, dx))) <= rad(50);
  return d <= zone.r + pad;
}
export function stepZones(world) {
  const now = world.now;
  for (const zone of world.zones) {
    if (zone.done) continue;
    if (zone.tick && now >= (zone.nextTick ?? 0)) {
      zone.nextTick = now + zone.tick.every;
      let loud = 3;
      for (const f of world.foes) if (f.hp > 0 && now >= (f.burnAt ?? 0) && dist(f, zone) <= zone.r + FOE_KITS[f.kind].radius) { f.burnAt = now + zone.tick.every - 10; hurtFoe(world, f, { damage: zone.tick.damage, angle: angleTo(zone, f), by: zone.tick.by, how: 'gift', quiet: loud-- <= 0 }); }
    }
    if (zone.kind === 'shock' && zone.blow) shock(world, zone);
    if (now < zone.until) continue;
    if (zone.blow && zone.kind !== 'shock') {
      for (const h of world.heroes) {
        if (!stands(h) || !ownOnly(world, h)) continue;
        // On the field of people elsewhere the disc is judged where they stood on their own screen when it was full.
        const p = stoodAt(world, h, zone.until);
        if (inZone(zone, p, h.remote ? 40 : 0)) hurtHero(world, h, { damage: zone.blow.damage, push: zone.blow.push ?? 0, angle: zone.kind === 'lane' ? zone.a : Math.atan2(p.y - zone.y, p.x - zone.x), parry: false, contact: zone.until, disc: true, slam: zone.kind === 'slam', by: zone.by, area: areaOf(zone) });
      }
      cue(world, 'boom', zone, { p: Math.min(7, Math.round(zone.r / 16)) });
    }
    if (zone.foes) for (const f of world.foes) { if (f.hp > 0 && dist(f, zone) <= (zone.foeR ?? zone.r)) hurtFoe(world, f, { damage: zone.foes, push: 160, angle: angleTo(zone, f), by: zone.kick ?? NOBODY, how: 'bomb' }); }
    zone.done = true;
    hooksOf(world).full?.(world, zone);
  }
  if (world.zones.some((z) => z.done)) world.zones = world.zones.filter((z) => !z.done);
}
const areaOf = (z) => (z.kind === 'lane' ? null : { x: z.x, y: z.y, a: z.a, reach: z.r, half: z.kind === 'slam' ? rad(50) : Math.PI });
/** The ring of a horn or drum passes over the heroes one after the other */
function shock(world, zone) {
  const now = world.now, span = zone.until - zone.at;
  zone.hit ??= [];
  for (const h of world.heroes) {
    if (!stands(h) || !ownOnly(world, h) || zone.hit.includes(h.slot)) continue;
    const t = h.remote ? Math.min(now, Math.max(h.input.t, now - NET.hold)) : now, p = stoodAt(world, h, t), d = Math.hypot(p.x - zone.x, p.y - zone.y), edge = (zone.r * (t - zone.at)) / span;
    if (Math.abs(d - edge) > 16 || t > zone.until) continue;
    zone.hit.push(h.slot);
    hurtHero(world, h, { damage: zone.blow.damage, push: zone.blow.push ?? 0, angle: Math.atan2(p.y - zone.y, p.x - zone.x), parry: false, contact: t });
  }
}

// ----------------------------------------------------------------------------------------------------------------------- shots

export function stepShots(world) {
  const now = world.now;
  for (const shot of world.shots) {
    if (shot.done) continue;
    if (STRAIGHT.has(shot.kind)) {
      if (shot.blow) atHeroes(world, shot);
      if (shot.hit && !shot.done) atFoes(world, shot);
    }
    shot.seen = now;
    // A ball waits a moment at its end for people whose own time is still behind.
    if (shot.done || now < shot.until + (shot.blow && STRAIGHT.has(shot.kind) && !isGhost(world) && world.heroes.some((h) => h.remote) ? NET.hold : 0)) continue;
    shot.done = true;
    if (shot.thing) landThing(world, shot);
    if (shot.kind === 'cabbage') cabbageLands(world, shot);
    hooksOf(world).landed?.(world, shot);
  }
  if (world.shots.some((s) => s.done)) world.shots = world.shots.filter((s) => !s.done);
}
function atHeroes(world, shot) {
  const now = world.now;
  for (const h of world.heroes) {
    if (!stands(h) || !ownOnly(world, h) || shot.skip.includes(h.slot)) continue;
    const t1 = Math.min(shot.until, h.remote ? Math.min(now, Math.max(h.input.t, now - NET.hold)) : now), t0 = shot.tested[h.slot] ?? shot.at;
    if (t1 <= t0) continue;
    shot.tested[h.slot] = t1;
    const way = passes(stoodAt(world, h, t1), shotAt(shot, t0), shotAt(shot, t1));
    if (way.d >= HERO.radius * world.mods.size + 6) continue;
    const contact = t0 + (t1 - t0) * way.k;
    shot.skip.push(h.slot);
    if (h.safeFrom <= contact && contact < h.safeUntil) continue; // it whistles past somebody who dashes
    shot.done = true;
    if (h.act === 'kolo') { cue(world, 'block', h, { a: shotAngle(shot) + Math.PI, who: h.slot }); return; }
    hurtHero(world, h, { ...shot.blow, angle: shotAngle(shot), contact, shot });
    return;
  }
}
export const shotAngle = (s) => Math.atan2(s.ty - s.y, s.tx - s.x);
function atFoes(world, shot) {
  const hero = world.heroes[shot.by], a = shotAt(shot, shot.seen), b = shotAt(shot, world.now), angle = shotAngle(shot), hit = shot.hit;
  if (!hero) return;
  const pad = 6 + (hero.remote ? NET.tolerance * 0.6 : 0), found = [];
  for (const f of world.foes) {
    if (f.hp <= 0 || shot.skip.includes(f.id)) continue;
    const p = isGhost(world) ? f : whereWas(world, f, world.now - hit.lag), way = passes(p, a, b);
    if (way.d < FOE_KITS[f.kind].radius + pad) found.push({ f, k: way.k });
  }
  for (const h of world.heroes) if (!shot.skip.includes(600 + h.slot) && isRival(world, hero, h)) {
    const p = isGhost(world) ? h : whereWas(world, h, world.now - hit.lag), way = passes(p, a, b);
    if (way.d < HERO.radius * world.mods.size + pad) found.push({ h, k: way.k });
  }
  if (found.length > 1) found.sort((p, q) => p.k - q.k);
  for (const { f, h } of found) {
    if (h) { shot.skip.push(600 + h.slot); shot.done = true; hurtHero(world, h, { damage: hit.damage, push: hit.push, angle, by: shot.by, how: 'weapon', contact: world.now, shot, volley: hit.volley }); return; }
    shot.skip.push(f.id);
    hurtFoe(world, f, { damage: hit.damage, angle, push: hit.push ?? 40, stun: hit.stun && !isBig(f) ? hit.stun : 0, by: shot.by, how: 'weapon' });
    woke(world, hero, f);
    if (hit.burst) { // Wildfire: the first body goes up in flames
      cue(world, 'boom', f, { p: 5, who: shot.by });
      for (const o of world.foes) if (o !== f && o.hp > 0 && dist(o, f) < hit.radius) hurtFoe(world, o, { damage: hit.burst, push: 90, angle: angleTo(f, o), by: shot.by, how: 'gift', quiet: true });
      if (!isGhost(world)) addZone(world, 'fire', f.x, f.y, 44, hit.burn, { tick: { every: 320, damage: 12 * mightOf(world, hero), by: shot.by } });
      hit.burst = 0;
    }
    if (hit.bounce) { // Swallows: once more to the next one
      hit.bounce--;
      const next = nextFoe(world, f, 190, shot.skip);
      if (next) {
        shot.done = true;
        const to = angleTo(f, next), far = Math.min(215, clearWay(world, f.x, f.y, to, 215)), more = addShot(world, shot.kind, f, { x: f.x + Math.cos(to) * far, y: f.y + Math.sin(to) * far }, (far / 719) * 1000, { by: shot.by, hit: { ...hit, pierce: 1 } });
        more.skip = [...shot.skip];
        return;
      }
    }
    if (--hit.pierce <= 0) { shot.done = true; return; }
  }
}
function nextFoe(world, at, far, skip) { let best = null, d = far; for (const f of world.foes) if (f.hp > 0 && !skip.includes(f.id)) { const e = dist(f, at); if (e < d) { d = e; best = f; } } return best; }
/** A parried ball flies back to whoever fired it, a parried cabbage lands on the thrower's head. */
export function sendBack(world, hero, hit) {
  const { shot } = hit;
  if (shot.kind === 'cabbage') {
    const thrower = world.heroes[shot.by];
    if (thrower) { addShot(world, 'cabbage', hero, thrower, 520, { by: hero.slot }).back = true; hero.deeds.splat = (hero.deeds.splat ?? 0) + 1; }
    return;
  }
  const from = hit.foe ?? world.heroes[shot.by], a = from ? angleTo(hero, from) : hit.angle + Math.PI, far = clearWay(world, hero.x, hero.y, a, 520), speed = 700;
  const damage = hit.foe ? (FOE_KITS[hit.foe.kind].parried ?? 46) * mightOf(world, hero) : shot.hit?.damage ?? 5;
  addShot(world, shot.kind, hero, { x: hero.x + Math.cos(a) * far, y: hero.y + Math.sin(a) * far }, (far / speed) * 1000, { by: hero.slot, hit: { damage, pierce: 1, push: shot.hit?.push ?? 90, lag: 0, stun: 400 } });
}
/** Lands with a splat: a push, never harm. In Megdan it comes from somebody in the hay. */
function cabbageLands(world, shot) {
  const at = { x: shot.tx, y: shot.ty };
  cue(world, 'splat', at, { who: shot.by, p: shot.back ? 1 : 0 });
  if (isGhost(world) || shot.back) return;
  const from = world.heroes[shot.by], blow = { damage: 0, push: DUEL.cabbage.push, ...shot.blow };
  for (const h of world.heroes) {
    if (!stands(h) || (from && !isRival(world, from, h) && !(from.act === 'hay' && teamOf(world, from) !== teamOf(world, h)))) continue;
    if (dist(h, at) > (blow.radius ?? DUEL.cabbage.radius) + HERO.radius * world.mods.size) continue;
    hurtHero(world, h, { ...blow, angle: angleTo(at, h) || angleTo(shot, at), by: shot.by, cabbage: true, contact: shot.until, shot });
    if (from) from.deeds.splat = (from.deeds.splat ?? 0) + 1;
  }
}
const teamOf = (world, h) => { const t = world.megdan?.teams?.[h.slot] ?? -1; return t < 0 ? 10 + h.slot : t; };

// --------------------------------------------------------------------------------------------------------------------- weapons

/** The weapon goes off at contact. `second`: the other circle of the Whirlwind. */
export function fire(world, hero, second = false) {
  const kit = weaponOf(hero), duel = clockOf(world, hero) === DUEL, a = hero.a, slow = duel ? DUEL[hero.weapon] : null, might = duel ? 1 : 1, contact = second ? world.now : hero.contact;
  const damage = (slow ? slow.damage : kit.damage) * mightOf(world, hero) * might;
  if (kit.kind === 'sweep') {
    const reach = reachOf(world, hero, kit.reach), arc = arcOf(world, hero, kit.arc), harder = duel && kit.damage > 50 ? 1.4 : 1;
    cue(world, 'sweep', hero, { a, who: hero.slot, p: hero.path });
    const n = strikeArea(world, hero, { reach, arc, damage: damage * harder, push: slow ? slow.push : 180, stun: 240, how: 'weapon', contact, parried: 550 });
    // The blade knocks bullets out of the air
    for (const s of world.shots) if (STRAIGHT.has(s.kind) && s.by !== hero.slot && !s.done) { const p = shotAt(s, world.now); if (dist(p, hero) < reach && (arc >= 180 || Math.abs(turn(a, angleTo(hero, p))) < rad(arc) + 0.2)) { s.done = true; cue(world, 'block', p, { a: shotAngle(s) + Math.PI, who: hero.slot }); } }
    if (kit.turns > 1 && !second) hero.second = world.now + 240;
    return n;
  }
  cue(world, 'shot', hero, { a, who: hero.slot, p: hero.path });
  const push = slow ? slow.push : 94, lag = hero.lag, volley = world.now * 8 + hero.slot + 1;
  const far = reachOf(world, hero, kit.reach) + 24;
  const one = (angle, hit) => {
    const x = hero.x + Math.cos(angle) * 14, y = hero.y + Math.sin(angle) * 14, way = clearWay(world, x, y, angle, far);
    const shot = addShot(world, kit.kind === 'fan' ? 'pistol' : 'rifle', { x, y }, { x: x + Math.cos(angle) * way, y: y + Math.sin(angle) * way }, (way / kit.speed) * 1000, { by: hero.slot, hit: { damage, push, lag, volley, pierce: 1, ...hit } });
    // The press is stamped, so the ball leaves at the exact moment of contact on every screen.
    const late = Math.min(120, Math.max(0, world.now - contact));
    shot.at -= late; shot.until -= late; shot.seen = shot.at;
  };
  if (kit.kind === 'fan') {
    const n = kit.shots, spread = rad(kit.spread);
    for (let back = 0; back <= (kit.behind ? 1 : 0); back++) for (let i = 0; i < n; i++) one(a + back * Math.PI + (i - (n - 1) / 2) * spread, { stun: kit.stun ?? 0, bounce: duel ? 0 : kit.bounce ?? 0 });
  } else one(a, { pierce: duel ? 1 : kit.pierce, burst: duel ? 0 : kit.burst ?? 0, radius: kit.radius ?? 0, burn: kit.burn ?? 0 });
  return 0;
}

/**
 * A blade meets everybody inside reach and arc: foes where the attacker saw them (press.v), rivals the same way.
 * @returns {number} bodies hit
 */
export function strikeArea(world, hero, { reach, arc, damage, push = 0, stun = 0, how, contact = world.now, parried = 0, parry = true, breaker = false }) {
  const from = stoodAt(world, hero, contact), hx = from.x, hy = from.y, ghost = isGhost(world), more = hero.remote ? NET.tolerance : 0, half = rad(arc), time = contact - hero.lag;
  let n = 0;
  const meets = (p, r) => { const dx = p.x - hx, dy = p.y - hy, d = Math.hypot(dx, dy); return d <= reach + r + more && (arc >= 180 || d < 37 || Math.abs(turn(hero.a, Math.atan2(dy, dx))) <= half + more / Math.max(40, d)); };
  if (!world.pvp) for (const f of world.foes) {
    if (f.hp <= 0) continue;
    const p = ghost ? f : whereWas(world, f, time);
    if (!meets(p, FOE_KITS[f.kind].radius * 0.5)) continue;
    const angle = Math.atan2(p.y - hy, p.x - hx);
    n++;
    hurtFoe(world, f, { damage, angle, push, stun: how === 'finisher' && isBig(f) ? 0 : stun, by: hero.slot, how, quiet: n > 6, pierce: breaker });
    woke(world, hero, f);
  }
  for (const h of world.heroes) if (isRival(world, hero, h)) {
    const p = ghost ? h : whereWas(world, h, time);
    if (!meets(p, HERO.radius * 0.5 * world.mods.size)) continue;
    n++;
    hurtHero(world, h, { damage, angle: Math.atan2(p.y - hy, p.x - hx), push, by: hero.slot, how, contact, parry, parried });
  }
  return n;
}
/** A finisher kicks bombs that lie around: they fly on and hurt the garrison instead. */
export function kickBombs(world, hero, reach) {
  if (isGhost(world)) return;
  for (const zone of world.zones) {
    if (!zone.bomb || zone.kick !== undefined || dist(zone, hero) > reach + 14) continue;
    const old = world.shots.find((s) => s.id === zone.bomb && s.kind === 'bomb');
    if (old && world.now < old.at + bombFlight(old)) continue; // still in the air
    const a = Math.abs(turn(hero.a, angleTo(hero, zone))) < 1.75 ? hero.a : angleTo(hero, zone), far = clearWay(world, zone.x, zone.y, a, FOE_KITS.sapper.kick), left = Math.max(520, zone.until - world.now);
    const from = { x: zone.x, y: zone.y }, to = { x: zone.x + Math.cos(a) * far, y: zone.y + Math.sin(a) * far };
    if (old) old.done = true;
    const shot = addShot(world, 'bomb', from, to, left, { by: hero.slot });
    zone.done = true;
    Object.assign(addZone(world, 'disc', to.x, to.y, zone.foeR ?? zone.r, left, { blow: { damage: 0, push: 0 }, foes: zone.foes * 1.2 * mightOf(world, hero), tag: zone.tag }), { bomb: shot.id, kick: hero.slot, foeR: zone.foeR });
    cue(world, 'throw', from, { a, who: hero.slot });
    hero.deeds.kicked = (hero.deeds.kicked ?? 0) + 1;
  }
}
/** A bomb is in the air for the first part of its time, then it lies there and hisses */
export const bombFlight = (s) => Math.min(650, (s.until - s.at) * 0.6);
/** Finishers, sweeps and landings bump friends */
export function shoveFriends(world, hero, reach, arc) {
  if (isGhost(world) || world.pvp) return;
  for (const h of world.heroes) {
    if (h === hero || !stands(h) || (inChalk(world, h) && inChalk(world, hero)) || dist(h, hero) > reach) continue;
    const a = angleTo(hero, h);
    if (arc < 180 && Math.abs(turn(hero.a, a)) > rad(arc)) continue;
    if (shoveHero(world, h, a, HERO.shove)) cue(world, 'snap', h, { a, who: h.slot });
  }
}
export { TAU, BOOST, say, kitOf };
