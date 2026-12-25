// Everything that happens to a body: damage, healing, control, knocks, marks that pop, Hype. One function each, boons and twists hook in here.
import { ability } from '../data/abilities.js';
import { CLASSES, UNDERDOG } from '../data/classes.js';
import { MARKS, MARK_TIME, STOLEN } from '../data/marks.js';
import { COMBAT, HAZARDS, HYPE } from '../data/rules.js';
import { alive, allies, angleTo, boon, enemies, gap, knockDrive, knockTime, nearest, twist } from './kit.js';

/** Which list of recent controls counts. Feet and head are limited separately. */
const LIMITED = { stun: 'head', down: 'head', chicken: 'head', root: 'feet' };
const later = (u, key, until) => (u.until[key] = Math.max(u.until[key] ?? 0, until));

export function combat(k) {
  const held = (u, now) => u.until.stun > now || u.until.down > now;
  const raging = (u, now) => u.until.ult > now && !!ability(u.cls, 'ult').unstoppable;

  /** Leaves the shadows. */
  function reveal(u) {
    u.faded = false;
    u.until.vanish = 0;
  }
  function act(u, name, ms, now) {
    u.act = name;
    u.actAt = now;
    u.actEnd = now + ms;
  }
  const cheer = (S, amount) => (S.heat = Math.min(1, S.heat + amount));

  // ---------------------------------------------------------------- Hype

  function hype(S, u, amount, why = null, from = null) {
    if (!u || !(u.hp > 0) || !amount) return 0;
    let n = amount;
    if (n > 0 && why !== 'steal' && why !== 'butter') {
      n *= twist(S).hype ?? 1;
      if (u.until.ult > S.now) n *= 0.4;
      if (!S.m.ffa) {
        const less = S.standing[1 - u.team] - S.standing[u.team];
        if (less > 0) n *= Math.min(HYPE.outnumberedMax, HYPE.outnumbered ** less);
      }
    }
    const before = u.hype;
    u.hype = Math.max(0, Math.min(100, u.hype + n));
    if (why) k.emit('hype', { to: u.i, from, amount: Math.round(u.hype - before), why });
    return u.hype - before;
  }

  // ---------------------------------------------------------------- damage and healing

  /** Everything the attacker adds. */
  function strength(S, a, v, what) {
    let n = a.might ?? 1;
    const strike = what.endsWith('.strike'), smash = what.endsWith('.smash');
    if (a.until.ult > S.now) n *= ability(a.cls, 'ult').power ?? 1;
    if (strike || smash) {
      n *= boon(a, 'bigweapon')?.power ?? 1;
      if (a.until.unarmed > S.now) n *= 0.4;
    }
    if (a.grudge === v.i) n *= boon(a, 'grudge')?.power ?? 1;
    return n;
  }

  /**
   * @param {number|null} by @param {number} to @param {number} amount before all factors @param {string} what source name
   * @param {'plain'|'heavy'|'back'|'ambush'|'splash'|'tick'} how  tick: poison, fire. Does not break a flex or a Fade
   * @returns {number} health lost
   */
  function hurt(S, by, to, amount, what, how = 'plain') {
    const v = S.slots[to], a = by == null ? null : S.slots[by], now = S.now;
    if (S.m.phase !== 'fight' || !alive(v) || !(amount > 0)) return 0;
    if (v.until.safe > now) {
      if (how !== 'tick') k.emit('hit', { by, to, what, amount: 0, how: 'immune' });
      return 0;
    }
    let n = amount * (twist(S).power ?? 1);
    if (a && a.team !== v.team) n *= strength(S, a, v, what);
    if (v.until.weak > now) n *= 1 + MARKS.cracked.weak;
    n = Math.max(1, Math.round(n));
    let left = n;
    if (v.shield > 0 && what !== 'fire') {
      const soak = Math.min(v.shield, left);
      v.shield -= soak;
      left -= soak;
    }
    const real = Math.min(v.hp, left);
    v.hp = Math.max(0, v.hp - left);
    k.emit('hit', { by, to, what, amount: n, how: left ? how : 'shield' });
    v.hurtAt = now;
    if (a && a.team !== v.team) {
      a.dealtAt = now;
      v.hurtBy[by] = now;
      a.stats.damage += real;
      if (S.meter) S.meter[what] = (S.meter[what] ?? 0) + real;
      hype(S, a, n * HYPE.dealt);
      if (k.leech) k.leech(S, a, real);
    }
    hype(S, v, n * HYPE.taken);
    cheer(S, n * 0.0002);
    if (v.faded && !(v.until.vanish > now)) reveal(v);
    if (v.flexAt && how !== 'tick') k.embarrass(S, v);
    if (v.cluck) {
      v.cluck.left -= n;
      if (v.cluck.left <= 0) wake(S, v);
    }
    if (v.hp <= 0) {
      k.fall(S, v, by, what);
      return real;
    }
    const thorns = boon(v, 'spiky');
    if (thorns && a && a.team !== v.team && how !== 'tick' && how !== 'splash' && CLASSES[a.cls].melee && /\.(strike|smash|mark)$/.test(what)) hurt(S, to, by, n * thorns.share, 'thorns', 'tick');
    const lunch = boon(v, 'lunch'), share = v.hp / v.hpMax;
    if (lunch && !v.used.lunch && share < lunch.below) {
      v.used.lunch = true;
      v.meals.push({ left: lunch.heal * v.hpMax, per: (lunch.heal * v.hpMax) / lunch.time / 2, next: now, what: 'lunch' });
      k.emit('boon', { by: to, boon: 'lunch' });
      k.emit('eat', { by: to, what: 'lunch' });
    }
    const exit = boon(v, 'exit');
    if (exit && !v.used.exit && share < exit.below) {
      v.used.exit = true;
      v.faded = true;
      v.until.vanish = now + exit.time * 1000;
      if (v.cast) k.stopCast(S, v, 'cancel');
      k.emit('boon', { by: to, boon: 'exit' });
    }
    return real;
  }

  /** @returns {number} health gained */
  function heal(S, by, to, amount, what) {
    const v = S.slots[to], a = by == null ? null : S.slots[by];
    if (!alive(v) || S.m.phase !== 'fight') return 0;
    const n = Math.round(amount * (1 - S.dampen) * (twist(S).heal ?? 1)), low = v.hp / v.hpMax < 0.3, real = Math.min(n, v.hpMax - v.hp);
    if (!(real > 0)) return 0;
    v.hp += real;
    k.emit('heal', { by, to, what, amount: real });
    if (a) {
      a.stats.healed += real;
      if (S.meter) S.meter.healed = (S.meter.healed ?? 0) + real;
      if (low && a !== v && real > 60) {
        a.stats.rescues++;
        hype(S, a, HYPE.rescue);
      }
    }
    return real;
  }

  // ---------------------------------------------------------------- control

  /**
   * Stun, root, down, chicken, disarm, slow. Limits of the game: never longer than COMBAT.control, the second within 12 s lasts half, the third does nothing.
   * @returns {number} seconds it really lasts, 0 = immune
   */
  function control(S, to, kind, seconds, by) {
    const v = S.slots[to], now = S.now, group = LIMITED[kind];
    if (!alive(v) || S.m.phase !== 'fight') return 0;
    let s = Math.min(seconds, COMBAT.control[kind] ?? 9);
    if (v.until.safe > now || v.until.immune > now || (raging(v, now) && kind !== 'disarm')) {
      if (group) k.emit('cc', { by, to, kind: 'immune', ms: 0 });
      return 0;
    }
    if (group) {
      const past = (v.controls[group] = v.controls[group].filter((t) => now - t < COMBAT.controlWindow * 1000));
      if (past.length >= 2) {
        k.emit('cc', { by, to, kind: 'immune', ms: 0 });
        return 0;
      }
      if (past.length) s *= COMBAT.controlHalf;
      past.push(now);
    }
    if (kind === 'stun' || kind === 'down') {
      // Stuns never add up to more than one long one.
      if (!held(v, now)) v.heldAt = now;
      s = Math.min(s, Math.max(0.05, COMBAT.control.stun - (now - v.heldAt) / 1000));
      later(v, kind, now + s * 1000);
      if (v.cast) k.stopCast(S, v, 'cancel');
      stopFlex(v);
      v.busy = 0;
      act(v, kind, s * 1000, now);
    } else if (kind === 'chicken') {
      if (v.cast) k.stopCast(S, v, 'cancel');
      stopFlex(v);
      reveal(v);
      v.form = 'chicken';
      v.cluck = { left: ability('mage', 'big').breaksAt };
      v.until.chicken = now + s * 1000;
      v.body.radius = 0.35;
      act(v, 'none', 0, now);
    } else later(v, kind === 'disarm' ? 'unarmed' : kind, now + s * 1000);
    if (kind === 'disarm') v.stats.disarmed += s;
    if (by != null) v.hurtBy[by] = now;
    k.emit('cc', { by, to, kind, ms: s * 1000 });
    return s;
  }
  /** Cluck! is over. */
  function wake(S, v) {
    if (!v.cluck) return;
    v.cluck = null;
    v.until.chicken = 0;
    if (v.hp > 0) v.form = 'fighter';
    v.body.radius = CLASSES[v.cls].radius;
    act(v, 'none', 0, S.now);
  }
  function stopFlex(u) {
    if (!u.flexAt) return;
    u.flexAt = 0;
    if (u.act === 'flex') u.actEnd = 0;
  }
  /** Washes everything off: Break Free, Holy Light. */
  function cleanse(S, v, all = false) {
    for (const key of ['stun', 'down', 'root', 'slow', 'weak', 'unarmed', 'burn']) if (all || !['stun', 'down'].includes(key)) v.until[key] = 0;
    v.dots = [];
    v.mark = null;
    if (v.cluck) wake(S, v);
    if (v.act === 'stun' || v.act === 'down') act(v, 'none', 0, S.now);
  }

  // ---------------------------------------------------------------- knocks

  /** Send somebody flying `metres` in direction (dx, dz). Walls and spikes on the way hurt: see bonk(). */
  function knock(S, by, to, dx, dz, metres) {
    const v = S.slots[to];
    if (!alive(v) || v.until.safe > S.now || raging(v, S.now)) return;
    const n = Math.hypot(dx, dz) || 1, far = metres * (boon(v, 'boots')?.knock ?? 1) * (twist(S).knock ?? 1);
    if (far < 0.3) return;
    const time = knockTime(far), speed = far / (time * 0.6), vx = (dx / n) * speed, vz = (dz / n) * speed;
    v.body.drive = knockDrive(vx, vz, time * 1000);
    v.rush = null;
    v.flung = { by, until: S.now + time * 1000 + 150 };
    stopFlex(v);
    if (!v.cast && !held(v, S.now) && metres >= 2) act(v, 'down', time * 1000, S.now);
    k.emit('knock', { by, to, x: v.body.x, z: v.body.z, vx, vz, ms: time * 1000 });
  }
  /** A flying body met something hard. contact: what stepBody() reported */
  function bonk(S, v, contact) {
    const now = S.now, h = HAZARDS[contact.kind];
    if (!h || contact.speed < COMBAT.bonkSpeed || now < v.bonkAt + COMBAT.bonkEvery * 1000 || !(v.flung?.until > now)) return;
    const by = v.flung.by, thrower = by == null ? null : S.slots[by];
    v.bonkAt = now;
    k.emit('bonk', { by, to: v.i, kind: contact.kind, x: v.body.x, z: v.body.z });
    cheer(S, 0.18);
    v.stats.bonked++;
    if (thrower && thrower.team !== v.team) {
      thrower.score.bonks++;
      hype(S, thrower, HYPE.bonk, 'bonk', v.i);
    }
    if (boon(v, 'boots')) return;
    if (h.time) {
      v.dots.push({ what: 'brazier', by, amount: h.damage / 2, every: 500, next: now, until: now + h.time * 1000 });
      later(v, 'burn', now + h.time * 1000);
    } else hurt(S, by, v.i, h.damage, contact.kind === 'fence' ? 'pillar' : contact.kind, 'heavy');
    if (h.stun) control(S, v.i, 'stun', h.stun, by);
  }

  // ---------------------------------------------------------------- marks

  function mark(S, by, to) {
    const a = S.slots[by], v = S.slots[to];
    if (!alive(v) || v.until.safe > S.now) return;
    const id = CLASSES[a.cls].mark, ms = (boon(a, 'sticky')?.time ?? MARK_TIME) * 1000;
    v.mark = { id, by, until: S.now + ms };
    k.emit('mark', { by, to, mark: id, ms });
  }
  /** Somebody smashed a marked enemy. The heart of the game. */
  function pop(S, by, to) {
    const v = S.slots[to], a = S.slots[by], now = S.now;
    if (!v.mark || !alive(v)) return;
    const { id, by: who } = v.mark, M = MARKS[id], owner = S.slots[who], rooted = v.until.root > now;
    const how = who === by || !owner ? 'own' : owner.team === a.team ? 'friend' : 'stolen';
    const amount = Math.round((how === 'own' ? M.alone : how === 'friend' ? M.friend : M.friend * STOLEN) * (boon(a, 'sticky')?.power ?? 1));
    v.mark = null;
    k.emit('pop', { by, to, mark: id, owner: who, how, amount });
    if (how === 'own') {
      a.stats.ownpops++;
      hype(S, a, HYPE.ownPop);
      cheer(S, 0.06);
    } else {
      a.stats.combos++;
      hype(S, a, HYPE.friendCombo, 'combo', who);
      cheer(S, 0.22);
      if (how === 'friend') {
        owner.stats.combos++;
        hype(S, owner, HYPE.friendCombo, 'combo', by);
        const pair = Math.min(by, who) + '-' + Math.max(by, who);
        S.pairs[pair] = (S.pairs[pair] ?? 0) + 1;
      }
    }
    const { x, z } = v.body, others = enemies(S, a).filter((o) => o !== v);
    if (id === 'cracked') later(v, 'weak', now + M.weakTime * 1000);
    if (id === 'venom') {
      // The victim takes the poison along, the cloud waits for the others.
      const every = 500, ticks = (M.cloud.time * 1000) / every;
      v.dots = v.dots.filter((d) => d.what !== 'venom');
      v.dots.push({ what: 'venom', by, amount: amount / ticks, every, next: now, until: now + M.cloud.time * 1000 - 10 });
      k.thing(S, { kind: 'cloud', x, z, by, team: a.team, state: M.cloud.radius * 2, until: now + M.cloud.time * 1000, amount: amount / ticks, every, spare: to });
      return;
    }
    if (id === 'charged') for (const o of others.filter((o) => gap(o.body, v.body) <= M.jump).sort((p, q) => gap(p.body, v.body) - gap(q.body, v.body)).slice(0, M.jumps)) hurt(S, by, o.i, amount, 'combo', 'splash');
    if (id === 'judged') for (const f of allies(S, a)) if (gap(f.body, v.body) <= M.healRange) heal(S, by, f.i, M.heal[how === 'own' ? 0 : 1], 'combo');
    if (a.cls === 'mage' && rooted) {
      const p = CLASSES.mage.passive, next = nearest(others, v.body, p.radius);
      if (next) hurt(S, by, next.i, p.damage, 'mage.passive', 'splash');
    }
    hurt(S, by, to, amount, 'combo', 'heavy');
  }

  /** A side with fewer fighters and no bots gets tougher. @returns {[health, damage]} */
  function underdog(mine, theirs) {
    if (mine >= theirs || !mine) return [1, 1];
    const row = UNDERDOG[mine + '-' + theirs];
    return row ?? [Math.min(2.6, theirs / mine), Math.min(1.35, 1 + (theirs - mine) * 0.1)];
  }

  return { hurt, heal, control, knock, bonk, hype, mark, pop, act, wake, held, raging, reveal, cleanse, stopFlex, later, cheer, underdog, angleTo };
}
