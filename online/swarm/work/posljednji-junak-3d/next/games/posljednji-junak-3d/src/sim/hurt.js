// Harm to heroes: safe moments, parry at both ends of its window, brace, shields, pushes. The defender's screen wins.
import { HERO, COOP, DUEL, NET, LAST, KOLO, FRESH, RALLY, rad } from '../data/tune.js';
import { FOE_KITS, GIFT_KITS } from '../data/content.js';
import { NOBODY, turn, angleTo } from '../protocol.js';
import { cue, deed, difficulty, stands, setAct, protect, crew } from './base.js';
import { clockOf, isLast, kitOf, flight, ofRank, learned } from './power.js';
import { stoodAt } from './history.js';
import { hooksOf, isGhost } from './live.js';
import { pushHero } from './move.js';
import { parriedFoe, together } from './foes.js';
import { sendBack } from './shots.js';
import { downHero } from './down.js';
import { breakRing } from './kolo.js';

/**
 * A blow lands on a hero. It is settled when the defender's answer can no longer come: at once after a parry or dash in time,
 * otherwise COOP.parry.late after contact, for people elsewhere as soon as their input is newer than that, at most NET.hold later.
 * @param {{damage:number, angle:number, push?:number, foe?:object, by?:number, parry?:boolean, gold?:boolean, contact?:number,
 *   area?:{x:number, y:number, a:number, reach:number, half:number}, shot?:object, parried?:number, how?:string}} blow
 *   angle = direction the blow travels. area = where it hurts: tested against the place the defender stood on their own screen at contact.
 *   parried = ms the attacking hero is stunned when it is parried
 */
export function hurtHero(world, hero, blow) {
  const hit = { parry: true, push: 0, by: NOBODY, contact: world.now, angle: 0, damage: 0, ...blow };
  if (isGhost(world) && hero.slot !== world.ghost) { cue(world, 'hit', hero, { a: hit.angle, who: hit.by, p: hit.how === 'finisher' ? 1 : hit.how === 'counter' ? 2 : 0 }); return; }
  if (!settle(world, hero, hit)) hero.pending.push(hit);
}
export function settleAll(world, hero) {
  if (hero.pending.length) hero.pending = hero.pending.filter((hit) => !settle(world, hero, hit));
}
/** Is the hero inside the area at the moment of contact, as seen on their own screen? pad widens it. */
export function reaches(world, hero, area, contact, pad = 0) {
  const p = stoodAt(world, hero, contact), dx = p.x - area.x, dy = p.y - area.y, d = Math.hypot(dx, dy);
  return d <= area.reach + pad && (area.half >= Math.PI || d < 20 || Math.abs(turn(area.a, Math.atan2(dy, dx))) <= area.half + pad / 120);
}
const faces = (a, angle, arc) => Math.abs(turn(a, angle + Math.PI)) <= rad(arc);

function settle(world, hero, hit) {
  if (!stands(hero)) return true;
  const now = world.now, late = hit.parry ? clockOf(world, hero).parry.late : 0;
  if (hero.safeFrom <= hit.contact && hit.contact < hero.safeUntil && !(hit.volley && hero.volley === hit.volley)) return true;
  if (hit.parry && parries(world, hero, hit) && (!hit.area || reaches(world, hero, hit.area, hit.contact, 16))) { parried(world, hero, hit); return true; }
  const heard = hero.remote ? hero.input.t : now;
  if (heard < hit.contact + late && now < hit.contact + (hero.remote ? NET.hold : late)) return false;
  if (hit.area && !reaches(world, hero, hit.area, hit.contact)) return true;
  if (!isGhost(world)) harm(world, hero, hit); // in a private world the host has the last word about harm
  return true;
}
function parries(world, hero, hit) {
  if (hero.act === 'kolo') return false;
  const P = clockOf(world, hero).parry, more = (isLast(world, hero) ? LAST.parry : 0) + (hit.by === NOBODY ? difficulty(world).parry : 0), before = hit.contact - hero.parryAt;
  return before <= P.early + more && -before <= P.late + (hero.remote ? NET.slack : 0) && faces(hero.parryA, hit.angle, P.arc);
}
/** Gold flash. One press may answer several blows, the reward comes once. */
function parried(world, hero, hit) {
  const C = clockOf(world, hero), at = Math.max(hit.contact, hero.parryAt), rival = hit.by !== NOBODY ? world.heroes[hit.by] : null;
  if (hero.paidAt !== hero.parryAt) {
    hero.paidAt = hero.parryAt;
    hero.streak++;
    Object.assign(hero, { stamina: Math.min(100, hero.stamina + C.parry.gainStamina), counterUntil: at + C.counter.window, parryWait: at + C.parry.againAfterSuccess, freeAt: at });
    if (hero.act === 'parry') hero.until = at + 160; // the pose stays a moment, the hands are free
    charge(hero, C === DUEL ? DUEL.gain.parry : COOP.parry.gainRally);
    deed(world, hero, 'parry');
  }
  cue(world, 'parry', hero, { a: hit.angle + Math.PI, who: hero.slot, p: Math.min(7, hero.streak), foe: hit.foe?.id ?? null });
  if (hit.shot) sendBack(world, hero, hit);
  else if (hit.gold) { const m = hit.foe.memo; if (!(m.together ??= []).includes(hero.slot)) m.together.push(hero.slot); together(world, hit.foe); }
  else if (hit.foe) parriedFoe(world, hero, hit);
  if (rival && hit.parried && rival.on && rival.hp > 0) {
    if (rival.act === 'kolo') breakRing(world, rival);
    else if (rival.act !== 'tumble' && rival.act !== 'fly') { Object.assign(rival, { struck: true, queue: null, beats: 0, counterUntil: 0 }); setAct(world, rival, 'stunned', hit.parried); }
  }
}
function harm(world, hero, hit) {
  const now = world.now, duel = hit.by !== NOBODY, kit = kitOf(hero), dancing = hero.act === 'kolo', fun = duel && !world.pvp; // fun: chalk ring in the camp
  const braced = hero.act === 'brace' && hit.parry !== null && faces(hero.a, hit.angle, COOP.brace.arc);
  let damage = fun ? 0 : hit.damage * (duel ? 1 : difficulty(world).damage), push = hit.push;
  if (now < hero.freshUntil) damage *= FRESH.damage;
  if (braced) { damage *= 1 - (kit.brace ?? COOP.brace.block); push *= 0.4; }
  else if (!duel && damage && covered(world, hero, hit)) damage *= 0.4;
  if (dancing) damage *= KOLO.armor;
  if (now < hero.shieldUntil && hero.shieldHp > 0) { const kept = Math.min(hero.shieldHp, damage); hero.shieldHp -= kept; damage -= kept; if (kept && !damage) { cue(world, 'block', hero, { a: hit.angle, who: hero.slot }); protect(hero, hit.contact - 250, 400); return; } }
  if (duel) { Object.assign(hero, { hitBy: hit.by, hitAt: now }); if (hit.volley) hero.volley = hit.volley; }
  hero.hp = Math.max(dancing ? 1 : 0, hero.hp - damage);
  hero.streak = 0;
  hero.parryAt = -1e9;
  protect(hero, hit.contact - 250, now - hit.contact + 250 + (duel ? DUEL.safe : HERO.safeAfterHit));
  if (damage || !hit.cabbage) cue(world, braced ? 'block' : 'hurt', hero, { a: hit.angle, who: hero.slot, p: Math.min(7, Math.round(damage / 6)) });
  if (duel) {
    const rival = world.heroes[hit.by];
    if (!hit.cabbage) { cue(world, 'hit', hero, { a: hit.angle, who: hit.by, p: hit.how === 'finisher' ? 1 : hit.how === 'counter' ? 2 : 0 }); charge(rival, DUEL.gain.hit); }
    if (hit.how === 'finisher') charge(hero, DUEL.gain.takenFinisher);
    push *= flight(world, hero);
  }
  if (hit.disc) hero.deeds.disc = (hero.deeds.disc ?? 0) + 1;
  if (dancing) { if (hit.gold || hit.slam) breakRing(world, hero); return; }
  if (hero.hp <= 0) {
    if (world.pvp) return hooksOf(world).out?.(world, hero, 'health', hit.by);
    return downHero(world, hero, hit.by);
  }
  if (push >= 8) pushHero(world, hero, hit.angle, push);
  else if (!braced) { Object.assign(hero, { struck: true, queue: null }); setAct(world, hero, 'stagger', 180); hero.freeAt = now; }
}
/** Novak braces for everyone who stands behind him */
function covered(world, hero, hit) {
  for (const h of world.heroes) if (h !== hero && h.on && h.act === 'brace' && kitOf(h).cover) {
    const d = Math.hypot(h.x - hero.x, h.y - hero.y);
    if (d < kitOf(h).cover && faces(h.a, hit.angle, COOP.brace.arc) && Math.abs(turn(h.a + Math.PI, angleTo(h, hero))) < 1.2) return true;
  }
  return false;
}
/** Rally charge. Echo makes everything count more. */
export const charge = (hero, amount) => { if (!hero) return; const echo = learned(hero, 'echo'); hero.rally = Math.min(100, hero.rally + amount * (echo ? ofRank(GIFT_KITS.echo.gain, echo) : 1)); };
export function heal(world, hero, amount) {
  if (!hero.on || hero.hp <= 0 || hero.hp >= hero.hpMax || hero.act === 'away') return;
  hero.hp = Math.min(hero.hpMax, hero.hp + amount);
  cue(world, 'heal', hero, { who: hero.slot });
}
/** Everybody earns the big charge of a leader */
export function chargeAll(world, amount) { for (const h of crew(world)) if (h.hp > 0) charge(h, amount); }
export const isBig = (foe) => foe.kind === 'leader' || !!FOE_KITS[foe.kind].boss;
export { RALLY };
