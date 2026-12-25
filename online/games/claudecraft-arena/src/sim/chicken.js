// Down is not out: falling, the egg, and everything a chicken can do. Late and waiting people are chickens too.
import { BOON } from '../data/boons.js';
import { CLASSES } from '../data/classes.js';
import { CHICKEN, COMBAT, HYPE } from '../data/rules.js';
import { makeDrive } from './body.js';
import { alive, boon, enemies, fighting, gap, knockDrive, nearest, PUNT, twist } from './kit.js';

/** ms the body lies there before the egg closes */
const LIE = 900;

export function chicken(k) {
  const { emit, act } = k;

  /** Somebody has no health left. */
  function fall(S, v, by, what) {
    const now = S.now;
    const recent = Object.entries(v.hurtBy).filter(([, at]) => now - at < COMBAT.assist * 1000).sort((a, b) => b[1] - a[1]).map(([i]) => +i).filter((i) => S.slots[i] && S.slots[i].team !== v.team);
    const killer = by != null && S.slots[by].team !== v.team ? by : (recent[0] ?? null);
    const team = killer == null ? null : S.slots[killer].team, helpers = recent.filter((i) => i !== killer && S.slots[i].team === team);
    v.hp = 0;
    v.shield = 0;
    v.stats.falls++;
    v.mark = null;
    v.dots = [];
    v.meals = [];
    v.queue = null;
    v.flexAt = 0;
    v.rush = null;
    v.hurtBy = {};
    if (v.cast) k.stopCast(S, v, 'cancel');
    k.endUlt(S, v);
    v.cluck = null;
    k.reveal(v);
    v.until = {};
    v.body.drive = null;
    act(v, 'fall', LIE, now);
    v.form = 'fighter';
    v.eggAt = now + LIE;
    v.hatchAt = v.eggAt + CHICKEN.hatch * 1000;
    v.backAt = 0;
    v.grudge = killer;
    emit('fall', { to: v.i, by: killer, help: helpers[0] ?? null, what });
    k.cheer(S, 0.4);
    if (killer != null) {
      const a = S.slots[killer];
      a.stats.takedowns++;
      a.score.last = now;
      if (what === 'peck') a.stats.peckdowns++;
      k.hype(S, a, 8);
      k.scored?.(S, v, a, helpers);
    }
    for (const i of helpers) S.slots[i].stats.assists++;
    const bang = boon(v, 'lastcluck');
    if (bang) {
      emit('boom', { by: v.i, what: 'lastcluck', x: v.body.x, z: v.body.z, r: bang.radius });
      for (const o of enemies(S, v)) if (gap(o.body, v.body) <= bang.radius + 0.4) k.hurt(S, v.i, o.i, bang.damage, 'lastcluck', 'heavy');
    }
  }
  /** Turn a waiting body into a chicken right here. */
  function hatch(S, v, as = 'chicken') {
    v.eggAt = v.hatchAt = 0;
    v.form = as === 'chicken' ? 'chicken' : 'fighter';
    v.body.radius = as === 'chicken' ? CHICKEN.radius : CLASSES[v.cls].radius;
    v.until.dizzy = 0;
    act(v, 'hatch', 500, S.now);
    emit('hatch', { to: v.i, as, x: v.body.x, z: v.body.z });
  }
  function grow(S, v) {
    if (v.eggAt && S.now >= v.eggAt) {
      v.eggAt = 0;
      v.form = 'egg';
      act(v, 'none', 0, S.now);
    }
    if (v.hatchAt && S.now >= v.hatchAt) hatch(S, v);
    if (v.cluck && S.now >= v.until.chicken) k.wake(S, v);
  }

  /** @returns {string|null} like press() */
  function birdButton(S, u, p) {
    if (u.until.dizzy > S.now) return 'busy';
    const now = S.now, b = u.body, golden = boon(u, 'goose');
    if (p.button === 'smash') return peck(S, u) ? null : 'range';
    if (p.button === 'mark') {
      const mine = S.things.filter((t) => t.by === u.i && (t.kind === 'egg' || t.kind === 'goldegg'));
      if (mine.length >= CHICKEN.egg.max) S.things = S.things.filter((t) => t !== mine[0]);
      u.ready.egg = now + (golden?.eggCd ?? CHICKEN.egg.cd) * 1000;
      const x = b.x - Math.sin(b.yaw) * 0.4, z = b.z - Math.cos(b.yaw) * 0.4;
      k.thing(S, { kind: golden ? 'goldegg' : 'egg', x, z, by: u.i, team: u.team, state: 0, armAt: now + CHICKEN.egg.arm * 1000, until: now + CHICKEN.egg.life * 1000 });
      act(u, 'lay', 450, now);
      emit('egg', { by: u.i, x, z });
      return null;
    }
    if (p.button === 'dash') {
      const stick = Math.hypot(p.x, p.z) > 0.25, yaw = stick ? Math.atan2(p.x, p.z) : b.yaw, f = CHICKEN.flutter;
      u.ready.flutter = now + f.cd * 1000;
      b.yaw = yaw;
      b.drive = makeDrive('flutter', Math.sin(yaw), Math.cos(yaw), f.distance, 0.45, { hop: f.height });
      act(u, 'flutter', 450, now);
      emit('use', { by: u.i, what: u.cls + '.dash', to: null, x: b.x, z: b.z, yaw });
      return null;
    }
    if (p.button === 'hush') {
      u.ready.bawk = now + CHICKEN.bawk.cd * 1000;
      act(u, 'bawk', 500, now);
      emit('bawk', { by: u.i });
      return null;
    }
    return 'chicken';
  }
  /** Finds somebody to peck. Misses cost little. */
  function peck(S, u, search = false) {
    const now = S.now, p = CHICKEN.peck;
    if (S.m.phase !== 'fight' || u.ready.peck > now || u.until.dizzy > now) return false;
    const v = nearest(enemies(S, u).filter((e) => e.form === 'fighter' && e.body.y < 1), u.body, p.range + 0.75);
    if (!v && search) return false;
    u.ready.peck = now + (v ? p.every : 0.5) * 1000;
    act(u, 'peck', 300, now);
    emit('peck', { by: u.i, to: v?.i ?? null });
    if (!v) return true;
    u.body.yaw = Math.atan2(v.body.x - u.body.x, v.body.z - u.body.z);
    const c = v.cast;
    if (c && !c.channel && !c.sealed && c.delays < p.delays) {
      c.delays++;
      c.ms += p.delay * 1000;
      v.actEnd += p.delay * 1000;
    }
    k.hurt(S, u.i, v.i, boon(u, 'lastcluck')?.peck ?? p.damage, 'peck', 'plain');
    return true;
  }
  /** Any Smash sends a chicken over the arena. */
  function punt(S, by, v, dx, dz) {
    const n = Math.hypot(dx, dz) || 1, far = CHICKEN.punt.distance * (twist(S).knock ?? 1), speed = far / (PUNT.time * 0.6), vx = (dx / n) * speed, vz = (dz / n) * speed;
    if (v.body.drive?.kind === 'knock') return;
    v.body.drive = knockDrive(vx, vz, PUNT.time * 1000, PUNT.hop);
    v.until.dizzy = S.now + CHICKEN.punt.dizzy * 1000;
    act(v, 'dizzy', CHICKEN.punt.dizzy * 1000, S.now);
    emit('punt', { by, to: v.i, vx, vz });
    k.hype(S, S.slots[by], HYPE.punt);
    k.cheer(S, 0.12);
  }
  /** Friend or foe: whoever steps on an egg slips. */
  function slip(S, v, egg) {
    const by = egg.by, b = v.body, speed = Math.hypot(b.vx, b.vz), yaw = speed > 1 ? Math.atan2(b.vx, b.vz) : b.yaw;
    emit('slip', { to: v.i, by, x: egg.x, z: egg.z });
    if (k.raging(v, S.now) || v.until.immune > S.now) return;
    if (!k.control(S, v.i, 'down', CHICKEN.egg.down, by)) return;
    b.drive = makeDrive('slip', Math.sin(yaw), Math.cos(yaw), CHICKEN.egg.slip, 0.5);
    v.rush = null;
    v.flung = { by, until: S.now + 650 };
    v.stats.slips++;
    k.cheer(S, 0.12);
    const owner = by == null ? null : S.slots[by];
    if (owner && owner.team !== v.team) {
      owner.score.eggs++;
      if (egg.kind === 'goldegg') for (const f of S.slots) if (f.team === owner.team && fighting(f)) k.hype(S, f, BOON.goose.hype, 'goose', v.i);
    }
  }
  return { fall, hatch, grow, birdButton, peck, punt, slip, isAlive: alive };
}
