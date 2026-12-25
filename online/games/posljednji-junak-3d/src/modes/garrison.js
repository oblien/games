// The garrison: who comes, along which road, and what every soldier does ten times per second.
// The core moves bodies and finishes blows. Here is decided who, where and when.
//
// A troop is a list of rows in world.goal.queue: { k: kind, b: band, x, y, at }. Rows become soldiers as soon as there is room on the field.
// band = number of the group. goal.posts[band] = [x, y] keeps a group at a place, goal.jobs[band] = what it is after: flag, cart, bucket, thief.
import { NOBODY, angleTo, dist, turn } from '../protocol.js';
import { FOE_KITS, MIX, SPECIALISTS } from '../data/content.js';
import { CROWD, SABRE, SCALE } from '../data/tune.js';
import { addZone, crew, cue, difficulty, foeBomb, foeCast, foeShoot, foeWind, heads, random, spawnFoe, standing } from '../sim/index.js';
import { along, clear, column, freeNear, gates, lineLength, nearestOn, way } from './ground.js';
import { chief, boss } from './bosses.js';
import { MAPS } from '../data/maps.js';

export const SAFE = 300; // nobody appears closer to a hero than this
export const COMMAND = new Set(['leader', 'commander', 'keeper', 'marshal', 'bigdrum']);
export const isBoss = (foe) => !!FOE_KITS[foe.kind].boss;

// ------------------------------------------------------------------------------------------------------------------ who comes

/** Mission points for this company: heads, leg, difficulty, nights of Until Dawn */
export const budget = (world, points) => points * SCALE.points[heads(world)] * SCALE.leg[Math.min(2, world.run.leg)] * difficulty(world).points * (world.goal?.nights ? 1 + 0.25 * world.goal.nights : 1);
/** Most soldiers on the field at once */
export const room = (world) => SCALE.alive[heads(world)];
/** Kinds for so many points. mix: { kind: share }, default is the mix of this leg */
export function recruits(world, points, mix) {
  const d = random(world), leg = Math.min(2, world.run.leg), base = mix ?? MIX[leg], rows = Object.entries(base), list = [];
  if (!mix) {
    const kinds = SPECIALISTS.slice(0, 2 + leg * 2), rest = 1 - rows.reduce((n, r) => n + r[1], 0);
    for (const kind of kinds) rows.push([kind, rest / kinds.length]);
  }
  let left = Math.max(1, points);
  while (left >= 0.75 && list.length < 160) {
    let kind = d.weighted(rows);
    if (FOE_KITS[kind].cost > left + 0.6) kind = 'soldier';
    left -= FOE_KITS[kind].cost;
    list.push(kind);
  }
  // Slow and strong ones first in the column, so that they arrive together with the quick ones.
  return list.sort((a, b) => FOE_KITS[a].speed - FOE_KITS[b].speed);
}
/**
 * Call a troop. It waits in goal.queue and walks in as there is room.
 * @param {{band?:number, at:{x:number,y:number}, post?:boolean, sides?:number, from?:{x:number,y:number,a:number}[], mix?:object, kinds?:string[], wait?:number, pace?:number, raw?:boolean}} o
 *   at = where they go or stand. post = they already stand there. from = gates, else picked on the roads. raw = points are not scaled
 */
export function muster(world, points, { band = 0, at, post = false, sides = 2, from, mix, kinds, wait = 0, pace = 90, raw = false }) {
  const goal = world.goal, list = kinds ?? recruits(world, raw ? points : budget(world, points), mix), d = random(world);
  if (post) {
    goal.posts[band] = [Math.round(at.x), Math.round(at.y)];
    list.forEach((k, i) => {
      const a = i * 2.4 + d() * 0.6, r = 48 + 17 * Math.sqrt(i * 3) + d() * 14, p = freeNear(world, at.x + Math.cos(a) * r, at.y + Math.sin(a) * r, SAFE);
      goal.queue.push({ k, b: band, x: Math.round(p.x), y: Math.round(p.y), at: world.now });
    });
    return list.length;
  }
  const doors = from ?? gates(world, at, sides), rows = doors.map(() => 0);
  list.forEach((k, i) => {
    const g = i % doors.length, p = column(world, doors[g], rows[g]++ % 12, SAFE);
    goal.queue.push({ k, b: band, x: Math.round(p.x), y: Math.round(p.y), at: world.now + wait + Math.floor(i / doors.length) * pace });
  });
  return list.length;
}
/** Every step: rows of the queue walk in while there is room. */
export function release(world) {
  const goal = world.goal, cap = room(world);
  if (!goal.queue.length || world.foes.length >= cap) return;
  const rest = [];
  let n = 0;
  for (const row of goal.queue) {
    if (row.at > world.now || n > 5 || world.foes.length >= cap) { rest.push(row); continue; }
    let at = row;
    if (crew(world).some((h) => h.act !== 'away' && dist(h, row) < SAFE)) {
      const g = gates(world, goal.posts[row.b] ? { x: goal.posts[row.b][0], y: goal.posts[row.b][1] } : row, 1)[0];
      at = column(world, g, n * 2, SAFE);
    }
    if (spawnFoe(world, row.k, at.x, at.y, { band: row.b, hp: row.hp, delay: 300 })) n++; else rest.push(row);
  }
  goal.queue = rest;
}
/** Soldiers of a band that are left, on the field and still to come */
export function left(world, ...bands) {
  let n = 0;
  for (const f of world.foes) if (f.hp > 0 && bands.includes(f.band)) n++;
  for (const r of world.goal.queue) if (bands.includes(r.b)) n++;
  return n;
}
/** Everybody who is left, as counts per kind and band. Goes into the checkpoint and is placed again after a lost candle. */
export function roll(world) {
  const rows = new Map();
  const add = (k, b, n = 1) => { const key = k + ':' + b; const r = rows.get(key) ?? [k, b, 0]; r[2] += n; rows.set(key, r); };
  for (const f of world.foes) if (f.hp > 0 && f.kind !== 'dummy' && f.kind !== 'shadow') {
    if (COMMAND.has(f.kind)) rows.set(f.id, [f.kind, f.band, 1, Math.round((f.hp / f.hpMax) * 1000) / 1000, f.memo.phase ?? 0, Math.round(f.hpMax)]);
    else add(f.kind, f.band);
  }
  for (const r of world.goal?.queue ?? []) add(r.k, r.b);
  return [...rows.values()];
}
/** The field is empty again, the same soldiers come back from far away. Nobody attacks for `peace` ms. */
export function regroup(world, rows = roll(world), peace = 3000) {
  const goal = world.goal;
  Object.assign(world, { foes: [], shots: world.shots.filter((s) => s.thing), zones: [], kolos: [], boss: 0 });
  goal.queue = [];
  goal.peace = world.now + peace;
  for (const [k, b, n, share, phase, hpMax] of rows) {
    const post = goal.posts[b], at = post ? { x: post[0], y: post[1] } : goal.base;
    if (COMMAND.has(k)) {
      const p = freeNear(world, at.x, at.y, SAFE), foe = spawnFoe(world, k, p.x, p.y, { band: b, hp: hpMax });
      if (!foe) continue;
      foe.hp = Math.max(1, hpMax * share);
      foe.memo.phase = phase;
      if (isBoss(foe)) world.boss = foe.id;
    } else if (n > 0) muster(world, 0, { band: b, at, post: !!post, kinds: Array(n).fill(k), wait: 600 });
  }
}

// ---------------------------------------------------------------------------------------------------------------- what they do

/** Whom this soldier is after: the nearest standing hero. The sabre and stolen goods attract, a crowded hero does not. */
function prey(world, foe) {
  const memo = foe.memo, now = world.now;
  const old = world.heroes[memo.prey];
  if (old?.on && old.hp > 0 && old.act !== 'away' && old.act !== 'hay' && now < memo.preyUntil) return old;
  let best = null, low = 1e9;
  for (const h of standing(world)) {
    let d = dist(foe, h);
    if (h.slot === world.run.sabre) d /= SABRE.hunted * 0.75;
    if (h.carry) d *= 0.8;
    if (h.slot === memo.prey) d *= 0.8;
    let n = 0;
    for (const f of world.foes) if (f !== foe && f.memo.prey === h.slot) n++;
    d += n * 11;
    if (d < low) { low = d; best = h; }
  }
  memo.prey = best?.slot ?? NOBODY;
  memo.preyUntil = now + 1600 + (foe.id % 7) * 160;
  return best;
}
/** At most CROWD.attackers soldiers strike at one hero at a time. A turn ends with the blow or after three seconds. */
function hasTurn(world, foe, hero, d, engage) {
  const memo = foe.memo, now = world.now;
  if (memo.turn !== undefined && (memo.turn !== hero.slot || memo.struck || now > memo.turnEnd)) memo.turn = undefined;
  memo.struck = false;
  if (memo.turn !== undefined) return true;
  if (now < foe.restUntil || d > engage) return false;
  let busy = 0;
  for (const f of world.foes) if (f !== foe && f.hp > 0 && f.memo.turn === hero.slot && (f.state !== 'stun' && f.state !== 'broken')) busy++;
  if (busy >= (world.run.difficulty === 'heroic' ? CROWD.attackersHeroic : CROWD.attackers)) return false;
  memo.turn = hero.slot;
  memo.turnEnd = now + 3200;
  return true;
}
const strike = (world, foe, a) => { foe.memo.struck = true; foe.target = foe.memo.prey; foeWind(world, foe, a); };
/** Place on a ring around a body. Soldiers drift along it, so the crowd is alive and readable. */
function circle(world, foe, hero, far, speed = 0.3) {
  const side = foe.id % 2 ? 1 : -1, sway = Math.sin(world.now / 2300 + foe.id * 1.7), a = angleTo(hero, foe) + side * speed * (0.55 + 0.45 * sway), r = far + (foe.id % 4) * 17;
  return { x: hero.x + Math.cos(a) * r, y: hero.y + Math.sin(a) * r };
}
/** Keep out of the zone where a boss is dancing, and never stand in a disc that belongs to friends: soldiers are not afraid of it. */
function toward(world, foe, to, radius) { foe.goal = way(world, foe, to, radius); }

/** Used by hooks.think. foe.state is 'walk' here. */
export function brain(world, foe) {
  const now = world.now, kit = FOE_KITS[foe.kind], goal = world.goal, memo = foe.memo;
  if (foe.kind === 'dummy') return scarecrow(world, foe);
  if (world.run.phase !== 'mission' || !goal || goal.over) return flee(world, foe);
  foe.speed = (memo.pace ?? kit.speed * difficulty(world).speed) * (memo.rush > now ? FOE_KITS.drummer.aura.speed : 1);
  if (now < goal.peace) { memo.turn = undefined; const h = prey(world, foe); if (h) foe.goal = dist(foe, h) < 260 ? away(world, foe, h, 280) : way(world, foe, h, 12); foe.target = NOBODY; return; }
  if (kit.boss) return boss(world, foe, prey(world, foe));
  if (foe.kind === 'leader') return chief(world, foe, prey(world, foe));
  const job = goal.jobs[foe.band];
  if (job === 'thief') return thief(world, foe);
  if (job === 'bucket') return bucket(world, foe);
  const hero = prey(world, foe);
  foe.target = hero?.slot ?? NOBODY;
  const d = hero ? dist(foe, hero) : 1e9;
  // The first seconds of a Last Hero: everybody steps back and stares.
  if (hero && world.run.last === hero.slot && now < world.run.lastUntil - 13500) { memo.turn = undefined; foe.goal = away(world, foe, hero, 200); foe.a = angleTo(foe, hero); return; }
  // A group that guards a place waits there until somebody comes near. Then it hunts for a while.
  const post = goal.posts[foe.band];
  if (post) {
    const p = { x: post[0], y: post[1] };
    if (hero && (d < 330 || dist(hero, p) < 250)) memo.awake = now + 9000;
    if (foe.hp < foe.hpMax) memo.awake = Math.max(memo.awake ?? 0, now + 4000);
    if (!(memo.awake > now)) { idleAt(world, foe, p); return; }
  }
  if ((job === 'flag' || job === 'cart') && goal.prize && raid(world, foe, hero, d)) return;
  if (!hero) { foe.goal = null; return; }
  (MINDS[foe.kind] ?? melee)(world, foe, hero, d, angleTo(foe, hero), kit);
}
function away(world, foe, hero, far) { const a = angleTo(hero, foe); return way(world, foe, freeNear(world, hero.x + Math.cos(a) * far, hero.y + Math.sin(a) * far)); }
function idleAt(world, foe, p) {
  const a = foe.id * 2.4 + Math.floor(world.now / 4000 + foe.id) * 0.8, r = 40 + (foe.id % 5) * 18, spot = { x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r };
  foe.target = NOBODY;
  foe.goal = dist(foe, spot) > 20 ? way(world, foe, spot, 12) : null;
}
/** The battle is over: hats in the hand and off along the nearest road. */
function flee(world, foe) {
  foe.target = NOBODY;
  if (!foe.memo.home) { const h = standing(world)[0] ?? foe, g = gates(world, foe, 1, { min: 420, want: 500 })[0]; foe.memo.home = h ? [Math.round(g.x), Math.round(g.y)] : [0, 0]; foe.speed *= 1.7; }
  foe.goal = way(world, foe, { x: foe.memo.home[0], y: foe.memo.home[1] }, 12);
}

function melee(world, foe, hero, d, a, kit) {
  const reach = kit.radius + (kit.reach ?? 41);
  if (hasTurn(world, foe, hero, d, 210)) {
    if (d < reach - 4 && world.now >= foe.restUntil) return strike(world, foe, a);
    return toward(world, foe, hero, kit.radius);
  }
  if (d > 200) return toward(world, foe, hero, kit.radius);
  foe.goal = circle(world, foe, hero, 116);
  if (dist(foe, foe.goal) < 14) foe.a = a;
}
/** Runner and outrider: a short lane of dust, straight through. */
function runner(world, foe, hero, d, a, kit) {
  const far = kit.charge.range;
  if (hasTurn(world, foe, hero, d, far + 130)) {
    if (d < far && d > 34 && world.now >= foe.restUntil && clear(world, foe, hero, kit.radius)) return strike(world, foe, a);
    return toward(world, foe, hero, kit.radius);
  }
  if (d > far + 90) return toward(world, foe, hero, kit.radius);
  foe.goal = circle(world, foe, hero, kit.circle ?? 138, kit.circle ? 0.75 : 0.45);
}
/** Shield bearer: slow, always the shield towards one hero, so that the friend can hit his back. */
function shield(world, foe, hero, d, a, kit) {
  const memo = foe.memo;
  if (!(memo.faceUntil > world.now)) { memo.face = hero.slot; memo.faceUntil = world.now + 5000; }
  memo.prey = memo.face;
  memo.preyUntil = memo.faceUntil;
  melee(world, foe, hero, d, a, kit);
  foe.a = a;
}
function shooter(world, foe, hero, d, a, kit) {
  const now = world.now;
  if (now >= foe.restUntil && d < kit.range - 30 && clear(world, foe, hero, 5)) {
    let all = 0, here = 0;
    for (const f of world.foes) if (f.state === 'aim') { all++; if (f.target === hero.slot) here++; }
    if (all < CROWD.aims && here < CROWD.aimsPerHero) return foeShoot(world, foe, a);
  }
  if (d < kit.keep - 90) { foe.goal = away(world, foe, hero, kit.keep); return; }
  if (d > kit.range - 70 || !clear(world, foe, hero, 5)) return toward(world, foe, hero, kit.radius);
  foe.goal = circle(world, foe, hero, kit.keep, 0.12);
  if (dist(foe, foe.goal) < 14) foe.a = a;
}
function sapper(world, foe, hero, d, a, kit) {
  if (world.now >= foe.restUntil && d < kit.range && world.zones.length < 12) {
    let flying = 0;
    for (const z of world.zones) if (z.kind === 'disc' && dist(z, hero) < 150) flying++;
    if (flying < 2) return foeBomb(world, foe, hero.x + (hero.vx ?? 0) * 0.35, hero.y + (hero.vy ?? 0) * 0.35);
  }
  if (d < 170) { foe.goal = away(world, foe, hero, 260); return; }
  if (d > kit.range - 30) return toward(world, foe, hero, kit.radius);
  foe.goal = circle(world, foe, hero, 230, 0.2);
}
/** Drummer and medic: a ring on the ground every few seconds, otherwise they hide behind the others. */
function aura(world, foe, hero, d, a, kit) {
  const memo = foe.memo, now = world.now, drum = foe.kind === 'drummer';
  memo.beat ??= now + 1500 + (foe.id % 5) * 300;
  if (now >= memo.beat && d < 620 && world.zones.length < 16) {
    memo.beat = now + kit.aura.every;
    const ms = drum ? kit.aura.time : 900;
    foeCast(world, foe, drum ? 900 : 700, a);
    addZone(world, drum ? 'drum' : 'mend', foe.x, foe.y, kit.aura.radius, ms, { tag: drum ? 'drum' : 'mend' });
    if (drum) for (const f of world.foes) if (dist(f, foe) < kit.aura.radius && !COMMAND.has(f.kind)) f.memo.rush = now + ms;
    return;
  }
  if (d < kit.radius + kit.reach + 26) return melee(world, foe, hero, d, a, kit);
  if (d < 190) { foe.goal = away(world, foe, hero, 240); return; }
  if (d > 270) return toward(world, foe, hero, kit.radius);
  foe.goal = circle(world, foe, hero, 220, 0.15);
}
const MINDS = { runner, outrider: runner, shield, sharpshooter: shooter, sapper, drummer: aura, medic: aura };
/** A mint ring is full: soldiers inside heal. */
export function mend(world, zone) {
  for (const f of world.foes) if (f.hp > 0 && f.hp < f.hpMax && !COMMAND.has(f.kind) && dist(f, zone) < zone.r) f.hp = Math.min(f.hpMax, f.hp + FOE_KITS.medic.aura.heal);
}

/** Half of a troop goes for the flag or the cart (goal.prize) unless a hero stands in the way. Returns true when it is busy with it. */
function raid(world, foe, hero, d) {
  const goal = world.goal, prize = goal.prize, memo = foe.memo, now = world.now, kit = FOE_KITS[foe.kind], far = dist(foe, prize);
  if (memo.hack) {
    if (now < memo.hack) return true;
    memo.hack = 0;
    if (far < 74) { goal.blows = (goal.blows ?? 0) + (foe.kind === 'guard' || foe.kind === 'shield' ? 2 : 1); cue(world, 'block', prize, { a: angleTo(foe, prize), foe: foe.id }); }
  }
  if (foe.id % 5 > 2 || MINDS[foe.kind] || foe.hp < foe.hpMax || (hero && d < 78 && foe.id % 5)) return false;
  memo.turn = undefined;
  if (far < 54) {
    foe.goal = null;
    if (now >= foe.restUntil) { memo.hack = now + 640; foeCast(world, foe, 640, angleTo(foe, prize)); }
    return true;
  }
  const a = angleTo(prize, foe);
  toward(world, foe, { x: prize.x + Math.cos(a) * 44, y: prize.y + Math.sin(a) * 44 }, kit.radius);
  return true;
}
/** Soldier with a bucket: to the brightest fire, two seconds of pouring. The mission reads goal.doused. */
function bucket(world, foe) {
  const goal = world.goal, memo = foe.memo, now = world.now, fires = (goal.fires ?? []).filter((f) => f.s);
  if (memo.hack) { if (now < memo.hack) return; memo.hack = 0; if (memo.fire !== undefined) { goal.doused = memo.fire; goal.jobs[foe.band] = 'bucket'; } }
  const hero = prey(world, foe), d = hero ? dist(foe, hero) : 1e9;
  if (!fires.length) { if (hero) melee(world, foe, hero, d, angleTo(foe, hero), FOE_KITS[foe.kind]); return; }
  const at = fires.reduce((a, b) => (dist(foe, a) <= dist(foe, b) ? a : b)), far = dist(foe, at);
  foe.target = NOBODY;
  if (far < 46) {
    foe.goal = null;
    if (now >= foe.restUntil) { memo.fire = goal.fires.indexOf(at); memo.hack = now + 1900; foeCast(world, foe, 1900, angleTo(foe, at)); }
    return;
  }
  // A hero in the way gets the bucket: a wet push, no harm.
  toward(world, foe, at, 12);
}
/** The outrider who snatched a letter laps the main road. */
function thief(world, foe) {
  const goal = world.goal, memo = foe.memo, line = MAPS[world.run.road[world.run.leg]].roads[0];
  foe.target = NOBODY;
  foe.speed = 150;
  if (goal.loot === undefined || goal.loot < 0) { const l = goal.letters.find((x) => x.s === 1 || x.s === 0); if (l) foe.goal = way(world, foe, l, 12); return; }
  memo.far ??= nearestOn(line, foe);
  const total = lineLength(line);
  let to = along(line, memo.far);
  for (let i = 0; i < 12 && (dist(foe, to) < 70 || Math.abs(to.x) > world.half.x - 24 || Math.abs(to.y) > world.half.y - 24); i++) { memo.far = (memo.far + 45) % total; to = along(line, memo.far); }
  foe.goal = way(world, foe, freeNear(world, to.x, to.y), 12);
}
/** The scarecrow in the camp swings every 2.4 s, always with the gold flash. It never hurts. */
function scarecrow(world, foe) {
  const near = standing(world).filter((h) => dist(h, foe) < 130).sort((a, b) => dist(a, foe) - dist(b, foe))[0];
  foe.goal = null;
  foe.target = near?.slot ?? NOBODY;
  if (world.now < (foe.memo.next ?? 0)) return;
  foe.memo.next = world.now + 2400;
  foeWind(world, foe, near ? angleTo(foe, near) : foe.a + 0.5);
}
/** Is a hero looking the other way? Shared by tests. */
export const behind = (a, b) => Math.abs(turn(b.a, angleTo(b, a))) > 1.8;
