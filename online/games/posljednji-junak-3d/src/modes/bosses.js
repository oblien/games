// Camp leaders and the four bosses. Everything they do is announced: rush lane, orange discs, rings, golden swing every nine seconds.
import { NOBODY, TAU, angleTo, dist, turn } from '../protocol.js';
import { FOE_KITS, MISSIONS } from '../data/content.js';
import { HERO, TOGETHER } from '../data/tune.js';
import { addShot, addZone, cue, foeCast, foeGold, foeWind, hurtHero, random, say, spawnFoe, standing } from '../sim/index.js';
import { clear, freeNear, gates, way } from './ground.js';
import { muster } from './garrison.js';

const SHELL = FOE_KITS.leader.shell;
/** Shells fall in turn: shadow on the ground, picture in the air, all discs full at their own moment. */
function shells(world, foe, spots, first = SHELL.min, gap = 170) {
  spots.forEach((p, i) => {
    if (world.zones.length > 17 || Math.abs(p.x) > world.half.x || Math.abs(p.y) > world.half.y) return;
    const ms = first + i * gap;
    addZone(world, 'disc', p.x, p.y, SHELL.radius, ms, { blow: { damage: SHELL.damage, push: 60 } });
    if (world.shots.length < 22) addShot(world, 'shell', foe, p, ms);
  });
}
const line = (foe, hero, n = 3) => { const a = angleTo(foe, hero), d = dist(foe, hero); return Array.from({ length: n }, (_, i) => { const r = d + (i - 1) * 84; return { x: foe.x + Math.cos(a) * r, y: foe.y + Math.sin(a) * r }; }); };
const round = (at, n, r, shift = 0) => Array.from({ length: n }, (_, i) => ({ x: at.x + Math.cos(shift + (i * TAU) / n) * r, y: at.y + Math.sin(shift + (i * TAU) / n) * r }));
/** Three runners from the nearest road */
function helpers(world, foe, kinds = ['runner', 'runner', 'runner']) {
  if (world.foes.length + world.goal.queue.length > 60) return;
  muster(world, 0, { band: 90, at: foe, kinds, sides: 1 });
  say(world, 'wave', { kind: 'reinforcements' });
}
/** Golden swing: due every nine seconds, needs somebody in front. True when it started. */
function golden(world, foe, hero, d) {
  const memo = foe.memo, now = world.now;
  memo.gold ??= now + 5200;
  if (now < memo.gold || d > TOGETHER.reach - 22) return false;
  memo.gold = now + TOGETHER.every;
  foe.target = hero.slot;
  foeGold(world, foe, angleTo(foe, hero));
  return true;
}
function press(world, foe, hero, d, kit) {
  const now = world.now, a = angleTo(foe, hero);
  if (now >= foe.restUntil) {
    if (kit.charge && d > 40 && d < kit.charge.range && clear(world, foe, hero, kit.radius * 0.7)) { foe.target = hero.slot; foeWind(world, foe, a); return true; }
    if (!kit.charge && d < kit.radius + kit.reach - 4) { foe.target = hero.slot; foeWind(world, foe, a); return true; }
  }
  // Golden swing is due: walk up to them. Otherwise keep a little distance, so there is room for the rush.
  const near = (foe.memo.gold ?? 0) - now < 1200 || !kit.charge ? 40 : 96;
  if (d > near + 14) foe.goal = way(world, foe, hero, kit.radius); else { foe.goal = null; foe.a = a; }
  return false;
}
/** Camp leader. He stays at his fire until somebody comes, then he does not let go. */
export function chief(world, foe, hero) {
  const memo = foe.memo, now = world.now, kit = FOE_KITS.leader, post = world.goal.posts[foe.band];
  if (!hero) { foe.goal = null; return; }
  const d = dist(foe, hero);
  if (post && !memo.awake) {
    if (d > 340 && foe.hp >= foe.hpMax) { foe.target = NOBODY; foe.goal = null; foe.a = angleTo(foe, hero); return; }
    memo.awake = true;
    memo.gold = now + 5200; memo.sign = now + 2600;
  }
  if (post && d > 560) { foe.goal = way(world, foe, { x: post[0], y: post[1] }, kit.radius); return; }
  if (golden(world, foe, hero, d)) return;
  memo.sign ??= now + 2600;
  memo.turn2 ??= foe.id % 3;
  if (now >= memo.sign && now >= foe.restUntil && d < 420) {
    memo.sign = now + 6800;
    const what = kit.signature[memo.turn2++ % 3];
    foe.target = hero.slot;
    foeCast(world, foe, 700, angleTo(foe, hero));
    if (what === 'runners') helpers(world, foe);
    else if (what === 'line') shells(world, foe, line(foe, hero));
    else shells(world, foe, round(hero, 6, 104, random(world)() * TAU), SHELL.min, 90);
    return;
  }
  press(world, foe, hero, d, kit);
}

/** Bosses: three phases. 10 points of soldiers at each change. */
export function boss(world, foe, hero) {
  const memo = foe.memo, now = world.now, share = foe.hp / foe.hpMax, phase = share > 0.66 ? 0 : share > 0.33 ? 1 : 2;
  world.boss = foe.id;
  memo.phase ??= 0;
  if (phase > memo.phase) {
    memo.phase = phase;
    memo.gold = now + 4200; memo.sign = now + 1500;
    say(world, 'boss', { kind: foe.kind, phase, x: Math.round(foe.x), y: Math.round(foe.y) });
    cue(world, 'horn', foe, { foe: foe.id });
    foeCast(world, foe, 900, foe.a);
    muster(world, MISSIONS.summit.phase, { band: 21, at: foe, sides: 2 });
    say(world, 'wave', { kind: 'reinforcements' });
    return;
  }
  if (!hero) { foe.goal = null; return; }
  const d = dist(foe, hero);
  if (golden(world, foe, hero, d)) return;
  memo.sign ??= now + 3000;
  if (now >= memo.sign && now >= foe.restUntil && d < 460) {
    memo.sign = now + [6200, 5600, 5000][memo.phase];
    foe.target = hero.slot;
    memo.n = (memo.n ?? 0) + 1;
    return SIGNATURE[foe.kind](world, foe, hero, d);
  }
  if (foe.kind === 'marshal') memo.shield = world.run.sabre; // his ice shield looks at the sabre
  const again = foe.kind === 'commander' && memo.phase === 2 && !memo.second && memo.rushed;
  if (again) { memo.second = true; foe.restUntil = now; }
  if (press(world, foe, hero, d, FOE_KITS[foe.kind])) { memo.rushed = !memo.second; memo.second = false; }
}
const SIGNATURE = {
  commander(world, foe, hero) {
    foeCast(world, foe, 700, angleTo(foe, hero));
    const spots = line(foe, hero, foe.memo.phase === 2 ? 4 : 3);
    // From phase 2 on every second volley also covers the wings.
    if (foe.memo.phase && foe.memo.n % 2) { const a = angleTo(foe, hero) + Math.PI / 2; spots.push({ x: hero.x + Math.cos(a) * 118, y: hero.y + Math.sin(a) * 118 }, { x: hero.x - Math.cos(a) * 118, y: hero.y - Math.sin(a) * 118 }); }
    shells(world, foe, spots);
  },
  /** Horn ring that grows from him, and three shadows of himself */
  keeper(world, foe, hero) {
    foeCast(world, foe, 800, angleTo(foe, hero));
    if (foe.memo.n % 2) return ring(world, foe, 300, 1700, 18);
    for (const f of world.foes) if (f.kind === 'shadow') f.hp = 0;
    const spots = round(hero, 4, 165, random(world)() * TAU).map((p) => freeNear(world, p.x, p.y));
    const mine = spots.splice(random(world).int(0, 3), 1)[0];
    Object.assign(foe, { x: mine.x, y: mine.y });
    for (const p of spots) { const s = spawnFoe(world, 'shadow', p.x, p.y, { band: 22 }); if (s) s.a = angleTo(s, hero); }
    cue(world, 'horn', foe, { foe: foe.id });
  },
  /** Avalanche in three lanes, the middle one through the hero */
  marshal(world, foe, hero) {
    const a = angleTo(foe, hero);
    foeCast(world, foe, 900, a);
    if (foe.memo.n % 3 === 0) return ring(world, foe, 230, 1300, 16);
    for (const side of [-1, 0, 1]) lane(world, { x: foe.x - Math.sin(a) * side * 104, y: foe.y + Math.cos(a) * side * 104 }, a, 480, 34, 1600, 24);
  },
  /** Shock rings on the beat, one more per phase */
  bigdrum(world, foe, hero) {
    foeCast(world, foe, 900, angleTo(foe, hero));
    for (let i = 0; i <= foe.memo.phase; i++) ring(world, foe, 320, 1500, 18, i * 620);
    if (foe.memo.phase === 2 && foe.memo.n % 2 === 0) lane(world, foe, angleTo(foe, hero), 620, 46, 1200, 22);
  },
};
/** Ring that grows from a body. It hurts where it passes, a dash goes through. wait = starts later */
export function ring(world, from, r, ms, damage, wait = 0) {
  if (wait) { (world.goal.later ??= []).push({ at: world.now + wait, x: Math.round(from.x), y: Math.round(from.y), r, ms, damage }); return; }
  const zone = addZone(world, 'shock', from.x, from.y, r, ms, { tag: 'ring' });
  Object.assign(zone, { hurt: damage, met: [] });
  cue(world, 'boom', from, { p: 3 });
}
export function lane(world, from, a, len, half, ms, damage) {
  const zone = addZone(world, 'lane', from.x, from.y, half, ms, { a, len, tag: 'lane' });
  zone.hurt = damage;
}
/** Every step of a mission: rings that grow, rings that start later */
export function dangers(world) {
  const goal = world.goal, now = world.now;
  if (goal.later?.length) {
    for (const r of goal.later) if (now >= r.at) ring(world, r, r.r, r.ms, r.damage);
    goal.later = goal.later.filter((r) => now < r.at);
  }
  for (const z of world.zones) {
    if (z.tag !== 'ring' || !z.met) continue;
    const front = z.r * Math.min(1, (now - z.at) / (z.until - z.at));
    for (const h of standing(world)) if (!z.met.includes(h.slot) && Math.abs(dist(h, z) - front) < HERO.radius + 3) {
      z.met.push(h.slot);
      hurtHero(world, h, { damage: z.hurt, push: 70, angle: angleTo(z, h), parry: false });
    }
  }
}
/** A lane is full: whoever still stands in it is carried along. */
export function sweepLane(world, z) {
  for (const h of standing(world)) {
    const d = dist(h, z), off = turn(z.a, angleTo(z, h)), forward = Math.cos(off) * d, side = Math.abs(Math.sin(off) * d);
    if (forward > -10 && forward < z.len && side < z.r + HERO.radius * 0.6) hurtHero(world, h, { damage: z.hurt, push: 110, angle: z.a, parry: false });
  }
  cue(world, 'boom', { x: z.x + Math.cos(z.a) * z.len * 0.5, y: z.y + Math.sin(z.a) * z.len * 0.5 }, { a: z.a, p: 4 });
}
/** A place for a boss or leader to appear: his own ground, but never in front of somebody's nose */
export function stage(world, at) {
  if (standing(world).every((h) => dist(h, at) >= 300)) return freeNear(world, at.x, at.y);
  return gates(world, at, 1, { min: 300, want: 320 })[0];
}
