// Everything that lies, rolls or burns on the sand: eggs, flames, clouds, totems, barrels, the drumstick.
import { ARENAS } from '../data/arenas.js';
import { HAZARDS, ROUND } from '../data/rules.js';
import { inside } from './arena.js';
import { alive, allies, angleTo, enemies, fighting, gap } from './kit.js';

const MOST = 31;

export function things(k) {
  /** Adds a thing. Ids stay below 64 and are never used twice at once. */
  function thing(S, t) {
    if (S.things.length >= MOST) {
      // Flames give way first, never the drumstick.
      const old = S.things.findIndex((o) => o.kind === 'flame' || o.kind === 'egg');
      S.things.splice(Math.max(0, old), 1);
    }
    do S.ids.thing = (S.ids.thing + 1) % 64;
    while (S.things.some((o) => o.id === S.ids.thing));
    const row = { y: 0, yaw: 0, state: 0, team: 2, by: null, next: S.now + (t.every ?? 0), ...t, id: S.ids.thing };
    S.things.push(row);
    return row;
  }
  const radius = (t) => t.state / 2;

  const life = {
    egg(S, t) {
      if (t.state === 0 && S.now >= (t.armAt ?? 0)) t.state = 1;
      if (t.y > 0) return void (t.y = Math.max(0, t.y - 9 * S.dt));
      if (t.state !== 1 || S.m.phase !== 'fight') return;
      for (const v of S.slots) if (fighting(v) && v.body.y < 0.35 && !(v.until.safe > S.now) && gap(v.body, t) < 0.55 + v.body.radius) {
        k.slip(S, v, t);
        return true;
      }
    },
    flame(S, t) {
      if (S.now < t.next) return;
      t.next += t.every;
      const owner = t.by == null ? null : S.slots[t.by];
      for (const v of owner ? enemies(S, owner) : S.slots.filter(alive)) if (gap(v.body, t) <= radius(t) + 0.3 && v.body.y < 0.8) {
        k.later(v, 'burn', S.now + 700);
        k.hurt(S, t.by, v.i, t.amount, t.what ?? 'burn', 'tick');
      }
    },
    cloud(S, t) {
      if (S.now < t.next) return;
      t.next += t.every;
      for (const v of enemies(S, S.slots[t.by])) if (v.i !== t.spare && gap(v.body, t) <= radius(t)) k.hurt(S, t.by, v.i, t.amount, 'venom', 'tick');
    },
    totem(S, t) {
      if (S.now < t.next) return;
      t.next += t.every;
      const u = S.slots[t.by];
      for (const f of S.slots) if (f.team === u.team && alive(f) && gap(f.body, t) <= 6) k.heal(S, t.by, f.i, t.amount, 'totem');
    },
    barrel(S, t) {
      t.x += t.vx * S.dt;
      t.z += t.vz * S.dt;
      t.yaw = Math.atan2(t.vx, t.vz);
      for (const s of ARENAS[S.m.arena].solids) {
        const dx = t.x - s.x, dz = t.z - s.z, d = Math.hypot(dx, dz) || 1, r = s.r + 0.7;
        if (d >= r) continue;
        // Bounces off to the side and rolls on.
        const nx = dx / d, nz = dz / d, into = t.vx * nx + t.vz * nz;
        t.x = s.x + nx * r;
        t.z = s.z + nz * r;
        if (into < 0) (t.vx -= 1.75 * into * nx), (t.vz -= 1.75 * into * nz);
        const speed = Math.hypot(t.vx, t.vz) || 1, keep = Math.max(7, speed * 0.92);
        t.vx *= keep / speed;
        t.vz *= keep / speed;
        if (++t.bumps > 3) return true;
      }
      if (S.now > t.at + 1200 && !inside(t.x, t.z, 0.5)) return true;
      const h = HAZARDS.barrel;
      for (const v of S.slots) {
        if (!alive(v) || v.body.y > 0.9 || v.team === t.team || t.hit.includes(v.i) || gap(v.body, t) > 1 + v.body.radius) continue;
        t.hit.push(v.i);
        v.stats.barrels++;
        k.emit('boom', { by: t.by, what: 'barrel', x: t.x, z: t.z, r: 1.5 });
        k.hurt(S, t.by, v.i, h.damage, 'barrel', 'heavy');
        k.knock(S, t.by, v.i, t.vx, t.vz, 3.5);
        k.control(S, v.i, 'down', h.down, t.by);
        k.cheer(S, 0.15);
      }
      for (const v of S.slots) if (v.form === 'chicken' && !(v.hp > 0) && !t.hit.includes(v.i) && gap(v.body, t) < 1.1 && v.body.y < 0.8) t.hit.push(v.i), k.punt(S, t.by ?? v.i, v, t.vx, t.vz);
    },
    drumstick(S, t) {
      if (t.y > 0) return void (t.y = Math.max(0, t.y - 11 * S.dt));
      const v = S.slots.find((u) => fighting(u) && gap(u.body, t) < ROUND.drumstick.radius + 0.2);
      if (!v) return;
      const { heal, time } = ROUND.drumstick;
      v.meals.push({ left: heal * v.hpMax, per: (heal * v.hpMax) / time / 2, next: S.now, what: 'drumstick' });
      k.emit('eat', { by: v.i, what: 'drumstick' });
      k.cheer(S, 0.1);
      return true;
    },
  };
  life.goldegg = life.egg;
  function live(S) {
    const gone = new Set();
    for (const t of [...S.things]) if ((t.until && S.now >= t.until) || life[t.kind]?.(S, t)) gone.add(t);
    if (gone.size) S.things = S.things.filter((t) => !gone.has(t));
  }

  /** A Smash hits a thing. near(point, more) says whether it is in the shape. */
  function smashThing(S, t, u, near) {
    if (t.kind === 'barrel' && near(t, 0.9)) {
      const b = u.body, yaw = angleTo(b, t), foe = enemies(S, u).filter((v) => Math.abs(Math.atan2(Math.sin(angleTo(t, v.body) - yaw), Math.cos(angleTo(t, v.body) - yaw))) < 0.7).sort((p, q) => gap(p.body, t) - gap(q.body, t))[0], to = foe ? angleTo(t, foe.body) : yaw;
      Object.assign(t, { vx: Math.sin(to) * 15, vz: Math.cos(to) * 15, by: u.i, team: S.m.ffa ? 2 : u.team, hit: [u.i], at: S.now, bumps: 0 });
      k.cheer(S, 0.1);
    }
    if (t.kind === 'totem' && t.team !== u.team && near(t, 0.4)) {
      t.state--;
      if (t.state <= 0) t.until = S.now;
    }
  }

  /** Poison, burning wood, lunch: what goes on by itself on a body. */
  function overTime(S, u) {
    for (const d of u.dots) {
      if (S.now < d.next) continue;
      d.next += d.every;
      k.hurt(S, d.by, u.i, d.amount, d.what, 'tick');
      if (!alive(u)) return;
    }
    if (u.dots.length) u.dots = u.dots.filter((d) => d.until > S.now);
    for (const m of u.meals) {
      if (S.now < m.next) continue;
      m.next += 500;
      const n = Math.min(m.left, m.per);
      m.left -= n;
      k.heal(S, u.i, u.i, n, m.what);
    }
    if (u.meals.length) u.meals = u.meals.filter((m) => m.left > 1);
    if (u.mark && u.mark.until <= S.now) u.mark = null;
    if (u.shield > 0 && !(u.until.ult > S.now)) u.shield = Math.max(0, u.shield - 12 * S.dt);
  }

  // ---------------------------------------------------------------- what the arena does

  const place = (S) => ARENAS[S.m.arena];
  /** 2.5 s warning, then barrels or the lion. */
  function stage(S) {
    const kind = place(S).event, d = k.dice(S);
    S.next = { kind, at: S.now + ROUND.eventWarn * 1000, side: d.chance(0.5) ? 1 : -1 };
    k.emit('stage', { kind: 'warn', x: 0, z: kind === 'barrels' ? S.next.side * 34 : 0, yaw: S.next.side > 0 ? Math.PI : 0, ms: ROUND.eventWarn * 1000 });
    if (kind === 'roar') for (const s of place(S).solids.filter((o) => o.kind === 'statue')) {
      // Each lion looks at whoever is closest.
      const v = S.slots.filter(fighting).sort((p, q) => gap(p.body, s) - gap(q.body, s))[0], yaw = v ? angleTo(s, v.body) : angleTo(s, { x: 0, z: 0 });
      k.zone(S, { by: null, what: 'statue', shape: 'cone', x: s.x, z: s.z, yaw, r: 13.5, angle: 1.3, ms: ROUND.eventWarn * 1000 });
      S.shots.push({ kind: 'roar', x: s.x, z: s.z, yaw, at: S.next.at });
    }
  }
  function staged(S) {
    if (!S.next || S.now < S.next.at) return;
    const { kind, side } = S.next, d = k.dice(S);
    S.next = null;
    if (kind !== 'barrels') return;
    k.emit('stage', { kind: 'barrels', x: 0, z: side * 34, yaw: side > 0 ? Math.PI : 0, ms: 7000 });
    k.cheer(S, 0.2);
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 1.5 + d.range(-0.3, 0.3), aim = (i - 2) * 5.2 + d.range(-1.5, 1.5), z = side * 34, speed = 9.5 + d.range(-0.6, 1.4), n = Math.hypot(aim * 0.55, 34) || 1;
      thing(S, { kind: 'barrel', x, z, y: 0, vx: ((aim * 0.55) / n) * speed, vz: ((-side * 34) / n) * speed, by: null, team: 2, state: 0, until: S.now + 11000, at: S.now + i * 90, hit: [], bumps: 0 });
    }
  }
  function roar(S, s) {
    k.emit('stage', { kind: 'roar', x: s.x, z: s.z, yaw: s.yaw, ms: 900 });
    k.cheer(S, 0.15);
    for (const v of S.slots) {
      const d = gap(v.body, s);
      if (d > 13.8 || Math.abs(Math.atan2(Math.sin(angleTo(s, v.body) - s.yaw), Math.cos(angleTo(s, v.body) - s.yaw))) > 0.72) continue;
      const dx = v.body.x - s.x, dz = v.body.z - s.z;
      if (alive(v)) {
        k.knock(S, null, v.i, dx, dz, 7);
        k.control(S, v.i, 'slow', 2, null);
      } else if (v.form === 'chicken') k.punt(S, v.i, v, dx, dz);
    }
  }
  /** The crowd feeds the weaker side. */
  function feed(S) {
    const d = k.dice(S), team = (t) => S.slots.filter((u) => u.team === t && alive(u)).reduce((n, u) => n + u.hp / u.hpMax, 0);
    let x = d.range(-7, 7), z = d.range(-5, 5);
    if (!S.m.ffa) {
      const weak = team(0) <= team(1) ? 0 : 1, group = S.slots.filter((u) => u.team === weak && alive(u));
      if (group.length) {
        x = group.reduce((n, u) => n + u.body.x, 0) / group.length + d.range(-3, 3);
        z = group.reduce((n, u) => n + u.body.z, 0) / group.length + d.range(-3, 3);
      }
    }
    const p = { x: Math.max(-20, Math.min(20, x)), z: Math.max(-24, Math.min(24, z)) };
    for (const s of place(S).solids) if (gap(p, s) < s.r + 1.4) (p.x = s.x * 0.45), (p.z = s.z * 0.45);
    S.things = S.things.filter((t) => t.kind !== 'drumstick');
    thing(S, { kind: 'drumstick', x: p.x, z: p.z, y: 12, until: S.now + 25000 });
    k.emit('stage', { kind: 'drumstick', x: p.x, z: p.z, yaw: 0, ms: 1100 });
  }
  /** Chicken Weather. */
  function eggFalls(S) {
    const d = k.dice(S), v = d.chance(0.6) ? S.slots.filter(fighting)[d.int(0, Math.max(0, S.slots.filter(fighting).length - 1))] : null;
    const x = v ? v.body.x + d.range(-3, 3) : d.range(-14, 14), z = v ? v.body.z + d.range(-3, 3) : d.range(-18, 18);
    if (!inside(x, z, 2) || place(S).solids.some((s) => gap(s, { x, z }) < s.r + 0.6)) return;
    thing(S, { kind: 'egg', x, z, y: 11, state: 0, armAt: S.now + 1300, until: S.now + 18000 });
  }

  return { thing, live, smashThing, overTime, stage, staged, roar, feed, eggFalls, allies };
}
