// The seven buttons of a fighter: strike, mark, smash, Big One, dash, hush, ultimate. Flex too.
// A blow that lands later waits in S.shots: { at, kind, by, to, ... } plain data, sorted by time when it is due.
import { ability, BUTTONS } from '../data/abilities.js';
import { CLASSES } from '../data/classes.js';
import { COMBAT, HYPE } from '../data/rules.js';
import { sight } from './arena.js';
import { bumps, planDash, reach, whyNot } from './allow.js';
import { makeDrive } from './body.js';
import { alive, allies, angleOff, angleTo, boon, enemies, fighting, gap, nearest, poultry, twist } from './kit.js';

/** Seconds between the press of a close strike and its hit. */
const SWING = 0.12;
const RAD = Math.PI / 180;

export function moves(k) {
  const { emit, act } = k;

  /** Can a see b? Faded rogues are visible within 6 m. */
  const seen = (u, v) => !v.faded || gap(u.body, v.body) <= CLASSES.rogue.passive.seen;
  /** The enemy a player means: the one he locked, or the nearest visible one in reach. */
  function aim(S, u, target, range = 0) {
    const v = target == null ? null : S.slots[target];
    if (v && v.team !== u.team && alive(v) && seen(u, v)) return v;
    return range ? nearest(enemies(S, u).filter((e) => fighting(e) && seen(u, e)), u.body, range) : null;
  }
  const from = (u) => ({ x: u.body.x, z: u.body.z, yaw: u.body.yaw });
  const seconds = (S, at) => Math.max(0, (at - S.now) / 1000);
  const busy = (S, u) => u.busy > S.now || (!!u.body.drive && u.body.drive.kind !== 'dash' && u.body.drive.kind !== 'leap' && u.body.drive.kind !== 'push') || !!u.rush;

  /** The same facts the device of the player knows. */
  function facts(S, u) {
    const bird = u.form === 'chicken';
    const cd = bird ? { mark: seconds(S, u.ready.egg), smash: seconds(S, u.ready.peck), dash: seconds(S, u.ready.flutter), hush: seconds(S, u.ready.bawk), big: 0 } : Object.fromEntries(['mark', 'smash', 'big', 'hush'].map((b) => [b, seconds(S, u.ready[b])]));
    if (!bird) cd.dash = u.spare > 0 ? 0 : seconds(S, u.ready.dash);
    cd.break = seconds(S, u.ready.break);
    return { cls: u.cls, form: u.form, hp: u.hp, hype: u.hype, boons: u.boons, x: u.body.x, z: u.body.z, held: k.held(u, S.now), root: u.until.root > S.now, casting: !!u.cast, busy: busy(S, u), cd };
  }

  // ---------------------------------------------------------------- strikes

  function strikes(S, u, want) {
    const now = S.now;
    if (!want.strike || u.cast || u.flexAt || u.ready.strike > now || k.held(u, now) || busy(S, u) || u.until.ultPose > now) return;
    const s = CLASSES[u.cls].strike, far = reach(u.cls, 'strike', u.boons), v = aim(S, u, want.target, far + (s.ranged ? 0 : COMBAT.stepIn));
    if (!v || !fighting(v)) return;
    const d = gap(u.body, v.body), b = u.body;
    if (d > far + (s.ranged ? 0.5 : COMBAT.stepIn) || (s.ranged && !sight(S.m.arena, b.x, b.z, v.body.x, v.body.z))) return;
    if (now - u.strike.at > s.every * 1000 + 900) u.strike.step = 0;
    const step = u.strike.step++, len = s.damage.length, angry = CLASSES[u.cls].passive.haste && u.hp < u.hpMax * CLASSES[u.cls].passive.below;
    u.strike.at = now;
    const every = s.every * (angry ? 1 - CLASSES[u.cls].passive.haste : 1);
    u.ready.strike = now + every * 1000;
    b.yaw = angleTo(b, v.body);
    act(u, 'strike' + (1 + (step % 3)), every * 1000, now);
    const what = u.cls + '.strike', ambush = u.faded && !(u.until.vanish > now && u.cls !== 'rogue');
    k.reveal(u);
    emit('use', { by: u.i, what, to: v.i, ...from(u) });
    const orb = s.splash && step % s.splash.every === s.splash.every - 1;
    const blow = { kind: 'strike', by: u.i, to: v.i, amount: s.damage[step % len], heavy: (len > 1 && step % len === len - 1) || orb, orb, ambush, back: !!s.backstab && angleOff(v.body.yaw, angleTo(b, v.body)) < 1.15 };
    if (s.ranged) shoot(S, u, v, what, s.speed, blow);
    else {
      if (d > far * 0.86) lunge(S, u, v, d - far * 0.8);
      S.shots.push({ ...blow, at: now + SWING * 1000, reach: far });
    }
    const fork = boon(u, 'fork');
    if (fork) {
      const other = nearest(enemies(S, u).filter((e) => e !== v && fighting(e) && seen(u, e)), v.body, fork.jump);
      if (other) shoot(S, u, other, what, s.speed, { ...blow, to: other.i, amount: blow.amount * fork.share, heavy: false, fork: true });
    }
  }
  function shoot(S, u, v, what, speed, blow) {
    const ms = speed ? Math.max(60, (gap(u.body, v.body) / speed) * 1000) : 60;
    emit('shot', { by: u.i, to: v.i, what, ms });
    S.shots.push({ ...blow, what, at: S.now + ms });
  }
  /** Close moves step in, so a blow that looks like a hit is one. */
  function lunge(S, u, v, metres) {
    if (u.body.drive || u.until.root > S.now) return;
    const far = Math.min(COMBAT.stepIn, Math.max(0, metres));
    if (far > 0.15) u.body.drive = makeDrive('push', v.body.x - u.body.x, v.body.z - u.body.z, far, 0.12, { drag: 0 });
  }

  // ---------------------------------------------------------------- blows that are due

  const land = {
    strike(S, s) {
      const u = S.slots[s.by], v = S.slots[s.to], what = u.cls + '.strike';
      if (!alive(v) || (s.reach && (gap(u.body, v.body) > s.reach + COMBAT.rangeSlack + 0.5 || k.held(u, S.now) || !alive(u)))) return;
      let n = s.amount, how = s.heavy ? 'heavy' : 'plain';
      if (s.back) (n *= CLASSES[u.cls].strike.backstab), (how = 'back');
      if (s.ambush) n = ambushed(S, u, v, n), (how = 'ambush');
      k.hurt(S, s.by, s.to, n, s.fork ? 'fork' : what, s.fork ? 'splash' : how);
      const p = CLASSES[u.cls].passive;
      if (p.refund && !s.fork) {
        u.bolts = u.bolts?.to === s.to ? { to: s.to, n: u.bolts.n + 1 } : { to: s.to, n: 1 };
        if (u.bolts.n % p.every === 0) u.ready.smash -= p.refund * 1000;
      }
      const splash = s.orb ? CLASSES[u.cls].strike.splash : u.until.ult > S.now ? ability(u.cls, 'ult').splash : null;
      if (splash) for (const o of enemies(S, u)) if (o !== v && gap(o.body, v.body) <= splash.radius) k.hurt(S, s.by, o.i, n * splash.share, what, 'splash');
    },
    mark(S, s) {
      const u = S.slots[s.by], v = S.slots[s.to], a = ability(u.cls, 'mark');
      if (!alive(v) || (!a.speed && gap(u.body, v.body) > a.range + COMBAT.stepIn + COMBAT.rangeSlack)) return;
      if (a.breaks && v.shield > 0) v.shield = 0;
      k.hurt(S, s.by, s.to, s.ambush ? ambushed(S, u, v, a.damage) : a.damage, a.id, s.ambush ? 'ambush' : 'plain');
      if (!alive(v)) return;
      if (a.slow) k.control(S, s.to, 'slow', a.slow.time, s.by);
      if (a.root) k.control(S, s.to, 'root', a.root, s.by);
      if (a.dot) {
        v.dots = v.dots.filter((d) => d.what !== a.id);
        v.dots.push({ what: a.id, by: s.by, amount: a.dot.damage, every: 1000, next: S.now + 1000, until: S.now + a.dot.time * 1000 + 50 });
      }
      k.mark(S, s.by, s.to);
    },
    fly(S, s) {
      const u = S.slots[s.by], v = S.slots[s.to];
      if (alive(u) && alive(v)) shoot(S, u, v, s.what, ability(u.cls, 'mark').speed, { kind: 'mark', by: s.by, to: s.to, ambush: s.ambush });
    },
    smash(S, s) {
      const u = S.slots[s.by], a = ability(u.cls, 'smash');
      if (!alive(u) || k.held(u, S.now) || u.form !== 'fighter') return;
      const far = reach(u.cls, 'smash', u.boons), b = u.body, butter = boon(u, 'butter');
      const inside = (p, more = 0) => {
        const d = gap(p, s);
        if (d > far + more) return false;
        return a.shape === 'circle' || d < 1.2 || angleOff(s.yaw, angleTo(s, p)) <= ((a.cone ?? 100) * RAD) / 2 + 0.12;
      };
      const main = a.shape === 'target' && s.to != null ? S.slots[s.to] : null;
      const hits = a.shape === 'target' ? (main && alive(main) && gap(b, main.body) <= far + COMBAT.stepIn + COMBAT.rangeSlack ? [main] : []) : enemies(S, u).filter((v) => inside(v.body, v.body.radius + 0.25));
      const spot = main && hits.length ? main.body : a.shape === 'target' ? { x: b.x + Math.sin(s.yaw) * 2, z: b.z + Math.cos(s.yaw) * 2 } : s;
      emit('boom', { by: s.by, what: a.id, x: spot.x, z: spot.z, r: a.shape === 'target' ? 2 : far });
      for (const v of hits) {
        const dx = v.body.x - b.x, dz = v.body.z - b.z, bird = v.form === 'chicken';
        if (v.mark) k.pop(S, s.by, v.i);
        k.hurt(S, s.by, v.i, s.ambush ? ambushed(S, u, v, a.damage) : a.damage, a.id, s.ambush ? 'ambush' : 'heavy');
        if (!alive(v)) continue;
        if (bird) k.punt(S, s.by, v, dx, dz);
        else if (a.knock) k.knock(S, s.by, v.i, dx, dz, a.knock);
        if (a.stun && !bird) k.control(S, v.i, 'stun', a.stun, s.by);
        if (butter) {
          const got = -k.hype(S, v, -butter.hype, 'butter', s.by);
          if (got > 0) k.hype(S, u, got, 'butter', v.i), (u.stats.stolen += got);
        }
      }
      // Chickens, barrels and totems get their share.
      const near = (p, r) => (a.shape === 'target' ? gap(p, b) <= far + 0.6 + r && angleOff(s.yaw, angleTo(b, p)) < 1.2 : inside(p, r + 0.4));
      for (const v of S.slots) if (poultry(v) && near(v.body, 0.35)) k.punt(S, s.by, v, v.body.x - b.x, v.body.z - b.z);
      for (const t of S.things) k.smashThing(S, t, u, near);
      const scorch = boon(u, 'scorch'), totem = boon(u, 'totem');
      if (scorch) for (const d of [2.4, 5]) k.thing(S, { kind: 'flame', x: s.x + Math.sin(s.yaw) * d, z: s.z + Math.cos(s.yaw) * d, by: s.by, team: u.team, state: 4 + (d > 3 ? 1 : 0), until: S.now + scorch.time * 1000, amount: scorch.damage / 2, every: 500, what: a.id });
      if (totem) {
        S.things = S.things.filter((t) => t.kind !== 'totem' || t.by !== s.by);
        k.thing(S, { kind: 'totem', x: b.x, z: b.z, by: s.by, team: u.team, state: totem.hits, until: S.now + totem.time * 1000, amount: totem.heal, every: 1000 });
      }
    },
    meteor(S, s) {
      const u = S.slots[s.by], a = ability('mage', 'ult');
      emit('boom', { by: s.by, what: a.id, x: s.x, z: s.z, r: a.radius });
      for (const v of enemies(S, u)) if (gap(v.body, s) <= a.radius + 0.3) k.hurt(S, s.by, v.i, a.damage, a.id, 'heavy');
      for (const v of S.slots) if (poultry(v) && gap(v.body, s) <= a.radius) k.punt(S, s.by, v, v.body.x - s.x || 1, v.body.z - s.z);
      k.thing(S, { kind: 'flame', x: s.x, z: s.z, by: s.by, team: u.team, state: 6, until: S.now + a.burn.time * 1000, amount: a.burn.damage / 2, every: 500, what: 'burn' });
      k.cheer(S, 0.08);
    },
    bolt(S, s) {
      const v = S.slots[s.to], a = ability('shaman', 'ult');
      if (!alive(v)) return;
      k.hurt(S, s.by, s.to, a.damage, a.id, 'plain');
      if (s.marks) k.mark(S, s.by, s.to);
    },
    hush: (S, s) => hushLands(S, s),
    roar: (S, s) => k.roar(S, s),
  };
  /** First hit out of the shadows. */
  function ambushed(S, u, v, n) {
    const p = CLASSES.rogue.passive;
    k.control(S, v.i, 'stun', p.stun, u.i);
    return n + p.ambush;
  }
  function due(S) {
    if (!S.shots.length) return;
    const ripe = S.shots.filter((s) => s.at <= S.now).sort((a, b) => a.at - b.at);
    if (!ripe.length) return;
    S.shots = S.shots.filter((s) => s.at > S.now);
    if (S.m.phase === 'fight') for (const s of ripe) land[s.kind]?.(S, s);
  }

  // ---------------------------------------------------------------- buttons

  /** How long a button rests, with ultimates and boons. Seconds. */
  function cooldown(S, u, button) {
    const ult = u.until.ult > S.now ? ability(u.cls, 'ult') : null;
    if (button === 'dash' && ult?.dashCd) return ult.dashCd;
    return ability(u.cls, button).cd + (button === 'hush' ? (boon(u, 'boomerang')?.cd ?? 0) : 0);
  }
  const pause = (u, ms, now) => (u.busy = Math.max(u.busy, now + ms));

  const button = {
    mark(S, u, v) {
      const a = ability(u.cls, 'mark'), ambush = u.faded, now = S.now, ms = a.windup * 1000;
      k.reveal(u);
      u.ready.mark = now + cooldown(S, u, 'mark') * 1000;
      pause(u, ms + 60, now);
      act(u, 'mark', ms + 260, now);
      emit('use', { by: u.i, what: a.id, to: v.i, ...from(u) });
      if (a.speed) return void S.shots.push({ kind: 'fly', what: a.id, by: u.i, to: v.i, ambush, at: now + ms });
      const d = gap(u.body, v.body);
      if (d > a.range * 0.86) lunge(S, u, v, d - a.range * 0.8);
      S.shots.push({ kind: 'mark', by: u.i, to: v.i, ambush, at: now + ms });
    },
    smash(S, u, v, p) {
      const a = ability(u.cls, 'smash'), now = S.now, ms = a.windup * 1000, b = u.body, far = reach(u.cls, 'smash', u.boons), ambush = u.faded;
      if (v && gap(b, v.body) <= far + 5) b.yaw = angleTo(b, v.body);
      else if (Number.isFinite(p.yaw)) b.yaw = p.yaw;
      k.reveal(u);
      u.ready.smash = now + cooldown(S, u, 'smash') * 1000;
      pause(u, ms + 90, now);
      act(u, 'smash', ms + 240, now);
      emit('use', { by: u.i, what: a.id, to: v?.i ?? null, ...from(u) });
      if (a.shape !== 'target') zone(S, { by: u.i, what: a.id, shape: a.shape, x: b.x, z: b.z, yaw: b.yaw, r: far, angle: (a.cone ?? 0) * RAD, ms });
      else if (v && gap(b, v.body) > far * 0.86) lunge(S, u, v, gap(b, v.body) - far * 0.8);
      S.shots.push({ kind: 'smash', by: u.i, to: v?.i ?? null, x: b.x, z: b.z, yaw: b.yaw, ambush, at: now + ms });
    },
    big(S, u, v) {
      const a = ability(u.cls, 'big'), now = S.now, spin = a.channel ? a.channel.time + (boon(u, 'tornado')?.time ?? 0) : 0, ms = (a.channel ? spin : a.cast) * 1000;
      k.reveal(u);
      u.cast = { what: a.id, to: v?.i ?? null, at: now, ms, delays: 0, sealed: null, channel: !!a.channel, n: 0 };
      act(u, a.channel ? 'channel' : 'cast', ms + COMBAT.castGrace * 1000 + 700, now);
      emit('cast', { by: u.i, what: a.id, to: u.cast.to, ms });
    },
    hush(S, u, v, p) {
      const a = ability(u.cls, 'hush'), now = S.now;
      u.ready.hush = now + cooldown(S, u, 'hush') * 1000;
      pause(u, 120, now);
      act(u, 'hush', 380, now);
      k.reveal(u);
      emit('use', { by: u.i, what: a.id, to: v.i, ...from(u) });
      const ms = a.speed ? Math.max(60, (gap(u.body, v.body) / a.speed) * 1000) : 100;
      if (a.speed) emit('shot', { by: u.i, to: v.i, what: a.id, ms });
      // The decision falls now, with the picture the player reacted to. The blow only delivers it.
      const good = stops(S, v, p.seen);
      if (good === 'first') v.cast.sealed = { by: u.i, at: now + ms };
      if (good) u.ready.hush = now + COMBAT.hushHitCd * 1000;
      if (!a.speed && gap(u.body, v.body) > a.range * 0.86) lunge(S, u, v, gap(u.body, v.body) - a.range * 0.8);
      S.shots.push({ kind: 'hush', by: u.i, to: v.i, at: now + ms, good: good === 'first', late: good === 'second', bounce: (a.bounce ?? 0) + (boon(u, 'boomerang') ? 1 : 0), first: v.i });
    },
    ult(S, u) {
      const a = ability(u.cls, 'ult'), now = S.now;
      k.reveal(u);
      u.hype = 0;
      u.until.ultPose = now + a.windup * 1000;
      u.until.immune = Math.max(u.until.immune ?? 0, now + a.windup * 1000 + 200);
      u.ult = { start: now + a.windup * 1000, until: now + (a.windup + a.time) * 1000, next: now + a.windup * 1000 + 200, n: 0, on: false };
      pause(u, a.windup * 1000, now);
      act(u, 'ult', a.windup * 1000 + 150, now);
      emit('use', { by: u.i, what: a.id, to: null, ...from(u) });
      k.cheer(S, 0.3);
      for (const v of enemies(S, u)) if (gap(v.body, u.body) <= 4) k.knock(S, u.i, v.i, v.body.x - u.body.x, v.body.z - u.body.z, 2);
    },
    dash(S, u, v, p) {
      const a = ability(u.cls, 'dash'), now = S.now;
      if (u.cast) {
        stopCast(S, u, 'cancel');
      }
      const plan = planDash(u.cls, u.body, p, v?.body ?? null, S.m.arena), b = u.body, start = from(u);
      const wait = cooldown(S, u, 'dash') * 1000;
      // Two charges: the first press starts the clock, the second one takes the spare. recharge() fills them one after the other.
      if (u.spare > 0 && u.ready.dash > now) u.spare = 0;
      else u.ready.dash = now + wait;
      k.stopFlex(u);
      emit('use', { by: u.i, what: a.id, to: v?.i ?? null, ...start, yaw: plan.yaw });
      b.yaw = plan.yaw;
      b.vx = b.vz = 0;
      const metres = plan.blink ? gap(b, plan.blink) : a.range;
      if (plan.blink) {
        b.drive = null;
        b.x = plan.blink.x;
        b.z = plan.blink.z;
        act(u, 'dash', 260, now);
      } else {
        b.drive = plan.drive;
        act(u, 'dash', plan.drive.time * 1000 + 60, now);
        if (a.stun) u.rush = { what: a.id, until: now + plan.drive.time * 1000, hits: [], dx: Math.sin(plan.yaw), dz: Math.cos(plan.yaw), speed: a.speed, to: v && gap(b, v.body) < a.range + 4 && angleOff(plan.yaw, angleTo(b, v.body)) < 0.5 ? v.i : null };
      }
      if (a.push) for (const e of enemies(S, u)) if (gap(e.body, start) <= 4) k.knock(S, u.i, e.i, e.body.x - start.x || 0.1, e.body.z - start.z, a.push);
      const hot = boon(u, 'hotfeet');
      if (hot) for (let i = 0; i < 4; i++) k.thing(S, { kind: 'flame', x: start.x + Math.sin(plan.yaw) * metres * (i / 4), z: start.z + Math.cos(plan.yaw) * metres * (i / 4), by: u.i, team: u.team, state: 3, until: now + hot.time * 1000, amount: hot.damage / 2, every: 500, what: 'hotfeet' });
    },
  };
  /** Double Dash: the clock ran out while both charges were used, so one is back and the clock starts for the other. */
  function recharge(S, u) {
    if (u.spare > 0 || u.ready.dash > S.now || !boon(u, 'doubledash')) return;
    u.spare = 1;
    u.ready.dash = S.now + cooldown(S, u, 'dash') * 1000;
  }
  /** Break Free: clears everything, a second of peace. */
  function breakFree(S, u) {
    const more = boon(u, 'stubborn');
    k.cleanse(S, u, true);
    u.until.immune = S.now + COMBAT.breakImmune * 1000;
    u.ready.break = S.now + (more?.cd ?? COMBAT.breakCd) * 1000;
    u.controls = { head: [], feet: [] };
    act(u, 'break', 350, S.now);
    emit('free', { by: u.i });
    k.cheer(S, 0.05);
    if (more) k.heal(S, u.i, u.i, more.heal, 'drumstick');
  }

  /** @returns {string|null} null when it worked, or a reason of DENY */
  function attempt(S, u, p) {
    const now = S.now, me = facts(S, u);
    if (!BUTTONS.includes(p.button)) return 'busy';
    if (S.m.phase !== 'fight') {
      // Before and after a round people may only make noise. Chickens may hop.
      if (u.form === 'chicken' && (p.button === 'hush' || p.button === 'dash') && !(me.cd[p.button] > 0)) return k.birdButton(S, u, p);
      return 'busy';
    }
    if (u.form === 'chicken') {
      const why = whyNot(p.button, me, null, S.m.arena);
      if (why) return why;
      if (p.button === 'dash' && u.hp > 0 && u.ready.break <= now) return breakFree(S, u), null;
      return k.birdButton(S, u, p);
    }
    const v = aim(S, u, p.target);
    const bird = p.button === 'smash' && S.slots.some((o) => poultry(o) && gap(o.body, u.body) < reach(u.cls, 'smash', u.boons) + 1);
    const why = whyNot(p.button, me, v?.body ?? null, S.m.arena, { slack: COMBAT.rangeSlack + (u.isBot ? 0 : 0.4), bird });
    if (why) return why;
    if (p.button === 'dash' && (me.held || me.root)) return breakFree(S, u), null;
    if (v && p.button !== 'dash') u.target = v.i;
    button[p.button](S, u, v, p);
    return null;
  }
  function press(S, slot, p, now) {
    S.now = now;
    const u = S.slots[slot];
    if (!u) return 'busy';
    const why = attempt(S, u, p);
    // A thumb that was a moment too early is not punished.
    u.queue = why === 'cooldown' || why === 'busy' || why === 'stunned' ? { p, until: now + 300 } : null;
    return why;
  }
  function retry(S, u) {
    if (!u.queue) return;
    if (S.now > u.queue.until || !attempt(S, u, u.queue.p)) u.queue = null;
  }

  // ---------------------------------------------------------------- Big Ones

  function stopCast(S, u, how) {
    const c = u.cast;
    if (!c) return;
    u.cast = null;
    if (how === 'cancel') u.ready.big = Math.max(u.ready.big, S.now + COMBAT.dashCancelCd * 1000);
    if (u.act === 'cast' || u.act === 'channel') act(u, how === 'done' ? 'release' : 'none', how === 'done' ? 420 : 0, S.now);
    emit('castEnd', { by: u.i, what: c.what, to: c.to, how });
  }
  function casts(S, u) {
    const c = u.cast, now = S.now;
    if (!c) return;
    if (u.form !== 'fighter' || k.held(u, now)) return stopCast(S, u, 'cancel');
    const a = ability(u.cls, 'big');
    if (c.channel) {
      const every = (a.channel.time * 1000 - 480) / (a.channel.ticks - 1), pull = boon(u, 'tornado');
      if (pull) for (const v of enemies(S, u)) {
        const d = gap(v.body, u.body);
        if (d < a.range + 2 && d > 1.4 && !v.body.drive) (v.body.x -= ((v.body.x - u.body.x) / d) * pull.pull * S.dt), (v.body.z -= ((v.body.z - u.body.z) / d) * pull.pull * S.dt);
      }
      while (now >= c.at + 300 + c.n * every && c.at + 300 + c.n * every < c.at + c.ms) {
        c.n++;
        for (const v of enemies(S, u)) if (gap(v.body, u.body) <= a.range + v.body.radius) k.hurt(S, u.i, v.i, a.damage, a.id, 'plain');
        if (!u.cast) return;
      }
      if (!c.sealed && now >= c.at + c.ms) {
        u.ready.big = now + a.cd * 1000;
        stopCast(S, u, 'done');
      }
      return;
    }
    if (c.sealed || now < c.at + c.ms + COMBAT.castGrace * 1000) return;
    let v = c.to == null ? null : S.slots[c.to];
    const ok = (e) => e && fighting(e) && e.team !== u.team && gap(e.body, u.body) <= a.range + (a.range < 5 ? COMBAT.rangeSlack + 0.6 : 3) && (a.range < 5 || sight(S.m.arena, u.body.x, u.body.z, e.body.x, e.body.z));
    if (a.shape === 'target' && !ok(v)) v = u.cls === 'shaman' ? nearest(enemies(S, u).filter((e) => ok(e) && seen(u, e)), u.body) : null;
    if (a.shape === 'target' && !v) return stopCast(S, u, 'cancel');
    c.to = v?.i ?? c.to;
    u.ready.big = now + a.cd * 1000;
    if (a.shape !== 'target') c.to = weakest(S, u, a.range).i;
    stopCast(S, u, 'done');
    release[u.cls](S, u, S.slots[c.to], a);
  }
  /** The friend who needs it most, or the caster. */
  const weakest = (S, u, range) => allies(S, u).filter((f) => gap(f.body, u.body) <= range).sort((p, q) => p.hp / p.hpMax - q.hp / q.hpMax)[0] ?? u;

  const release = {
    shaman(S, u, v, a) {
      const done = new Set();
      let at = u.body, next = v;
      for (let i = 0; i < a.bodies && next; i++) {
        done.add(next);
        at = next.body;
        if (next.team === u.team) k.heal(S, u.i, next.i, a.heal, a.id);
        else k.hurt(S, u.i, next.i, a.damage, a.id, 'heavy');
        next = nearest(S.slots.filter((o) => alive(o) && !done.has(o) && (o.team !== u.team || o.hp < o.hpMax)), at, a.jump);
      }
    },
    rogue(S, u, v, a) {
      const more = boon(u, 'fingers'), got = -k.hype(S, v, -(more?.steal ?? a.steal), 'steal', u.i);
      k.hype(S, u, got, 'steal', v.i);
      u.stats.stolen += Math.round(got);
      k.hurt(S, u.i, v.i, a.damage, a.id, 'plain');
      k.control(S, v.i, 'disarm', a.disarm, u.i);
      if (more && alive(v)) v.ready.dash = Math.max(v.ready.dash, S.now + 5000), (v.spare = 0);
    },
    mage(S, u, v, a) {
      k.control(S, v.i, 'chicken', a.chicken, u.i);
      const flock = boon(u, 'flock');
      const next = flock && nearest(enemies(S, u).filter((e) => e !== v && fighting(e)), v.body, flock.jump);
      if (next) k.control(S, next.i, 'chicken', a.chicken, u.i);
      k.cheer(S, 0.12);
    },
    paladin(S, u, v, a) {
      const got = k.heal(S, u.i, v.i, v === u ? (a.self ?? a.heal) : a.heal, a.id), shiny = boon(u, 'tooshiny');
      k.cleanse(S, v);
      if (v !== u) k.heal(S, u.i, u.i, a.heal * CLASSES.paladin.passive.share, 'paladin.passive');
      if (shiny) {
        v.shield = Math.max(v.shield, shiny.shield);
        for (const e of enemies(S, u)) if (gap(e.body, v.body) <= 6) k.control(S, e.i, 'slow', shiny.time, u.i);
      }
      return got;
    },
  };

  // ---------------------------------------------------------------- Hush

  /** Was the cast running in the picture the player saw, and is it not too late? */
  function stops(S, v, seenAt) {
    const c = v.cast;
    if (!c) return null;
    const saw = Math.max(Number.isFinite(seenAt) ? seenAt : S.now, S.now - COMBAT.hushWindow * 1000), end = c.at + c.ms;
    if (saw < c.at - 40 || Math.min(saw, S.now) > end + 10) return null;
    return c.sealed ? 'second' : 'first';
  }
  function hushLands(S, s) {
    const u = S.slots[s.by], v = S.slots[s.to], a = ability(u.cls, 'hush');
    let good = false;
    if (alive(v)) {
      if (v.cast?.sealed?.by === s.by && s.good) good = true;
      else if (s.jumped && v.cast && !v.cast.sealed) good = true; // the bouncing shield stops whatever it meets
      if (good) {
        stopCast(S, v, 'hushed');
        v.ready.big = S.now + (COMBAT.hushMinCd + a.lock) * 1000;
        v.hushedAt = S.now;
        u.ready.hush = Math.min(u.ready.hush, S.now + COMBAT.hushHitCd * 1000);
        u.stats.hush++;
        v.stats.hushed++;
        k.hype(S, u, HYPE.hush, 'hush', v.i);
        k.cheer(S, 0.2);
      }
      emit('hush', { by: s.by, to: s.to, ok: good || s.late ? 1 : 0 });
      k.hurt(S, s.by, s.to, a.damage, a.id, 'plain');
      const loud = boon(u, 'loudmouth');
      if (good && loud && alive(v)) {
        k.hurt(S, s.by, s.to, loud.damage, 'loudmouth', 'heavy');
        k.knock(S, s.by, s.to, v.body.x - u.body.x, v.body.z - u.body.z, loud.distance);
      }
    } else if (v.cast) v.cast.sealed = null;
    if (!s.bounce) return;
    // Shield Throw jumps on, the Boomerang comes back to the first one.
    const next = nearest(enemies(S, u).filter((e) => e.i !== s.to && alive(e)), v.body, a.jump) ?? (boon(u, 'boomerang') && s.first !== s.to && alive(S.slots[s.first]) ? S.slots[s.first] : null);
    if (!next) return;
    const ms = Math.max(80, (gap(v.body, next.body) / a.speed) * 1000);
    emit('shot', { by: s.to, to: next.i, what: a.id, ms });
    S.shots.push({ kind: 'hush', by: s.by, to: next.i, at: S.now + ms, jumped: true, bounce: s.bounce - 1, first: s.first });
  }

  // ---------------------------------------------------------------- charge and spur

  /** Somebody stands in the way of a dash. */
  function rush(S, u) {
    const r = u.rush, b = u.body;
    if (!r) return;
    if (!b.drive || (b.drive.kind !== 'dash')) return void (u.rush = null);
    const a = ability(u.cls, 'dash'), bowl = boon(u, 'bowling');
    for (const v of enemies(S, u)) {
      if (r.hits.includes(v.i) || !fighting(v) || !bumps(b, v.body)) continue;
      // Only what is in front counts, or a charge would stop at somebody it starts next to and runs away from.
      if ((v.body.x - b.x) * r.dx + (v.body.z - b.z) * r.dz < -0.2) continue;
      r.hits.push(v.i);
      if (a.carry) {
        const rest = b.drive.left * a.speed;
        k.knock(S, u.i, v.i, r.dx, r.dz, Math.min(8, rest + 2));
        k.control(S, v.i, 'stun', a.stun, u.i);
        return void (u.rush = null);
      }
      if (bowl) {
        k.knock(S, u.i, v.i, r.dx + (r.dz * (r.hits.length % 2 ? 0.8 : -0.8)), r.dz - (r.dx * (r.hits.length % 2 ? 0.8 : -0.8)), 2.5);
        k.control(S, v.i, 'down', a.stun, u.i);
        if (r.hits.length < bowl.bodies) continue;
      } else k.control(S, v.i, 'stun', a.stun, u.i);
      b.drive = null;
      b.vx = b.vz = 0;
      u.actEnd = Math.min(u.actEnd, S.now + 80);
      return void (u.rush = null);
    }
  }

  // ---------------------------------------------------------------- ultimates and flex

  function ults(S, u) {
    const t = u.ult, now = S.now;
    if (!t) return;
    const a = ability(u.cls, 'ult');
    if (now >= t.until || !(u.hp > 0)) return endUlt(S, u);
    if (now < t.start) return;
    if (!t.on) {
      t.on = true;
      u.until.ult = t.until;
      emit('ult', { by: u.i, on: 1 });
      if (a.shield) for (const f of allies(S, u)) if (gap(f.body, u.body) <= 20) f.shield = Math.max(f.shield, a.shield);
    }
    if (!a.every || now < t.next || u.form !== 'fighter') return;
    t.next += a.every * 1000;
    const near = enemies(S, u).filter((v) => gap(v.body, u.body) <= a.range && fighting(v) && seen(u, v));
    if (!near.length) return;
    if (u.cls === 'shaman') {
      const v = nearest(near.filter((e) => sight(S.m.arena, u.body.x, u.body.z, e.body.x, e.body.z, 2.2)), u.body);
      if (!v) return;
      t.n++;
      emit('shot', { by: u.i, to: v.i, what: a.id, ms: 90 });
      S.shots.push({ kind: 'bolt', by: u.i, to: v.i, at: now + 90, marks: t.n % a.marks === 0 });
    } else {
      const v = near.find((e) => e.i === u.target && t.n % 2 === 0) ?? near[t.n % near.length], lead = a.warn * 0.35;
      t.n++;
      const x = v.body.x + v.body.vx * lead, z = v.body.z + v.body.vz * lead;
      zone(S, { by: u.i, what: a.id, shape: 'circle', x, z, yaw: 0, r: a.radius, angle: 0, ms: a.warn * 1000 });
      S.shots.push({ kind: 'meteor', by: u.i, x, z, at: now + a.warn * 1000 });
    }
  }
  function endUlt(S, u) {
    if (!u.ult) return;
    const on = u.ult.on;
    u.ult = null;
    u.until.ult = 0;
    if (on) emit('ult', { by: u.i, on: 0 });
  }
  k.leech = (S, a, n) => {
    const share = a.until.ult > S.now ? ability(a.cls, 'ult').leech : 0;
    if (!share) return;
    const friends = allies(S, a).filter((f) => f.hp < f.hpMax && gap(f.body, a.body) <= 15);
    for (const f of friends) k.heal(S, a.i, f.i, (n * share) / friends.length, 'paladin.ult');
  };

  /** Hold it in front of an enemy. Get hit and everybody saw it. */
  function flex(S, slot, on, now) {
    S.now = now;
    const u = S.slots[slot];
    if (!u) return;
    if (!on) return k.stopFlex(u);
    if (u.flexAt || !fighting(u) || u.cast || busy(S, u) || k.held(u, now) || u.body.drive || S.m.phase === 'ready' || S.m.phase === 'intro') return;
    if (S.m.phase === 'fight' && u.ready.flex > now) return;
    if (u.ready.pose > now) return;
    u.flexAt = now;
    u.ready.pose = now + 900;
    act(u, 'flex', 60000, now);
    k.reveal(u);
    emit('flex', { by: slot, how: 'start' });
  }
  function flexing(S, u) {
    if (!u.flexAt) return;
    const more = boon(u, 'showoff'), time = more?.time ?? HYPE.flexTime;
    if (S.now - u.flexAt < time * 1000) return;
    k.stopFlex(u);
    if (S.m.phase !== 'fight') return;
    u.ready.flex = S.now + HYPE.flexCd * 1000;
    if (!enemies(S, u).some((v) => gap(v.body, u.body) <= HYPE.flexRange)) return emit('flex', { by: u.i, how: 'done' });
    u.stats.flexes++;
    emit('flex', { by: u.i, how: 'done' });
    k.hype(S, u, more?.hype ?? HYPE.flex, 'flex');
    k.cheer(S, 0.15);
  }
  function embarrass(S, u) {
    k.stopFlex(u);
    u.ready.flex = S.now + HYPE.flexCd * 1000;
    u.stats.flexfails++;
    emit('flex', { by: u.i, how: 'fail' });
    k.hype(S, u, HYPE.flexFail, 'fail');
    k.cheer(S, 0.12);
  }

  // ---------------------------------------------------------------- warnings on the ground

  function zone(S, z) {
    const id = (S.ids.zone = (S.ids.zone + 1) % 1024);
    S.zones.push({ ...z, id, team: z.by == null ? null : S.slots[z.by].team, at: S.now, land: S.now + z.ms });
    emit('zone', { ...z, id });
    return id;
  }

  /** The rogue's Fade: a few quiet seconds and he is gone. */
  function fade(S, u) {
    if (u.until.vanish > S.now) return;
    const p = CLASSES[u.cls].passive;
    if (!p.after) return void (u.faded &&= false);
    if (u.faded || S.m.phase !== 'fight' || u.form !== 'fighter') return;
    const last = Math.max(u.hurtAt, u.dealtAt), stuck = u.dots.length || u.cast || u.flexAt || u.until.ult > S.now || u.busy > S.now;
    if (!stuck && S.now - last >= p.after * 1000) u.faded = true;
  }

  return { strikes, due, recharge, press, retry, casts, stopCast, rush, ults, endUlt, flex, flexing, embarrass, zone, fade, aim, seen, facts, cooldown, attempt, twistOf: twist };
}
