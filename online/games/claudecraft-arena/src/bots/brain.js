// How a bot plays. It presses the same buttons as a person, sees what a person sees, needs time to react and makes readable mistakes.
//
//   think(S, slot, now, rng, { level, slow }) -> { input, press, say }     4 to 6 times a second per bot
//     input  { x, z, yaw, strike, flex, target }   as from readInput()
//     press  { button, seen, target, yaw, x, z } or null      say  id of a quick line or null
//     slow   share by which reactions are stretched, for people who lose a lot
// Memory lives in S.slots[slot].mind and is never saved.
import { ability } from '../data/abilities.js';
import { ARENAS } from '../data/arenas.js';
import { BOT_LEVELS, BOT_MANNERS, BOT_MOODS } from '../data/bots.js';
import { CLASSES } from '../data/classes.js';
import { RING, ROUND } from '../data/rules.js';
import { blocking, inside, sight } from '../sim/arena.js';
import { reach } from '../sim/allow.js';
import { alive, allies, angleOff, angleTo, enemies, fighting, gap, nearest } from '../sim/kit.js';

const unit = (x, z) => {
  const n = Math.hypot(x, z) || 1;
  return { x: x / n, z: z / n };
};
const human = (u) => !u.isBot && !u.away;

function born(u, rng, now) {
  const mood = rng.pick(Object.keys(BOT_MOODS));
  return { mood, target: null, swapAt: 0, casts: {}, react: 1, side: rng.sign(), sideAt: 0, flexAt: now + rng.range(4, BOT_MOODS[mood].flex) * 1000, flexEnd: 0, hold: 0, patience: 0, flee: 0, daze: 0, seenBurn: false, takedowns: 0, dodge: {}, sayAt: 0, eggAt: 0, feet: 1 };
}

export function think(S, slot, now, rng, { level = 'gladiator', slow = 0 } = {}) {
  const u = S.slots[slot], L = BOT_LEVELS[level] ?? BOT_LEVELS.gladiator, M = (u.mind ??= born(u, rng, now)), b = u.body, m = S.m, c = CLASSES[u.cls];
  const react = (rng.range(...L.reaction) * (1 + slow)) * 1000;
  const out = { input: { x: 0, z: 0, yaw: b.yaw, strike: false, flex: false, target: null, px: null, pz: null }, press: null, say: null };
  const go = (dir, share = 1) => (out.input.x = dir.x * share, out.input.z = dir.z * share);
  const face = (p) => (out.input.yaw = angleTo(b, p));
  const push = (button, target = null, dir = null) => {
    if (out.press) return;
    out.press = { button, seen: now, target: target?.i ?? null, yaw: out.input.yaw, x: dir?.x ?? 0, z: dir?.z ?? 0 };
  };

  if (m.phase === 'none' || m.phase === 'over' || u.form === 'egg' || u.form === 'out') return out;
  // Out of the gate and into the sun.
  if (Math.abs(b.z) > 31 && (m.phase === 'intro' || m.phase === 'fight')) {
    go(unit(-b.x * 0.25 + (slot % 3) - 1, -Math.sign(b.z) * 6));
    out.input.yaw = Math.atan2(out.input.x, out.input.z);
    return out;
  }
  if (m.phase === 'end' || m.phase === 'draft') return party(S, u, M, now, rng, out);

  const seen = enemies(S, u).filter((v) => !v.faded || gap(v.body, b) < 6), foes = seen.filter((v) => v.form === 'fighter'), mates = allies(S, u).filter((v) => v !== u);
  const ready = (button) => u.ready[button] <= now || (button === 'dash' && u.spare > 0);

  // ---- poultry: be a nuisance
  if (u.form === 'chicken') {
    const v = nearest(foes, b);
    if (u.hp > 0 && u.ready.break <= now && u.until.chicken - now > 1500 && rng.chance(0.25)) push('dash');
    if (!v) return party(S, u, M, now, rng, out);
    const d = gap(b, v.body), bird = u.hp > 0;
    const circle = unit(v.body.x - b.x + M.side * (v.body.z - b.z) * 0.35, v.body.z - b.z - M.side * (v.body.x - b.x) * 0.35);
    const busy = u.ready.peck - now > 500;
    go(around(S, b, bird || busy ? { x: b.x + (busy ? -circle.x + circle.z : circle.x) * 4, z: b.z + (busy ? -circle.z - circle.x : circle.z) * 4 } : v.body, 0.4));
    face(v.body);
    out.input.strike = d < 2.2;
    if (now > M.eggAt && d < 5 && d > 1.5) (M.eggAt = now + rng.range(4000, 9000)), push('mark');
    else if (d > 6 && u.ready.flutter <= now && rng.chance(0.3)) push('dash', null, unit(v.body.x - b.x, v.body.z - b.z));
    else if (rng.chance(0.05)) push('hush');
    if (now > M.sideAt) (M.side = rng.sign()), (M.sideAt = now + rng.range(900, 2600));
    return out;
  }

  // ---- whom?
  const target = pickTarget(S, u, M, L, foes, now, rng), v = target;
  out.input.target = v?.i ?? null;
  const d = v ? gap(b, v.body) : 99, far = reach(u.cls, 'strike', u.boons), share = u.hp / u.hpMax;
  const clear = v ? sight(m.arena, b.x, b.z, v.body.x, v.body.z) : false;
  const person = v && mates.some((f) => human(f) && gap(f.body, v.body) < 14);

  // ---- caught: get out of it?
  const held = u.until.stun > now || u.until.down > now, stuck = held || u.until.root > now;
  if (stuck) {
    const left = Math.max(u.until.stun ?? 0, u.until.down ?? 0, u.until.root ?? 0) - now;
    if (u.ready.break <= now && left > 350 && (share < 0.55 || rng.chance(0.06)) && rng.chance(L.dodge * 0.5)) push('dash');
    if (held) return out;
  }

  // ---- where?
  const fire = S.fire < 60 ? S.fire : 99, out2 = Math.hypot(b.x, b.z);
  if (S.told?.burn && !M.seenBurn) {
    // "What? Fire?" Everybody turns the wrong way for a moment.
    M.seenBurn = true;
    if (rng.chance(0.7)) M.daze = now + 600;
  }
  let goal = null, urgent = false;
  const margin = L.dodge > 0.9 ? 3.2 : L.dodge > 0.7 ? 2 : -0.5;
  if (now < M.daze) goal = { x: b.x + b.z, z: b.z - b.x };
  else if (out2 > fire - margin && (M.dodge.fire ??= rng.chance(L.dodge)) !== undefined) {
    if (!M.dodge.fire) M.dodge.fire = rng.chance(0.25);
    if (M.dodge.fire || out2 > fire + 1) (goal = { x: 0, z: 0 }), (urgent = out2 > fire - 0.5);
  } else delete M.dodge.fire;
  if (!goal) {
    const danger = dangers(S, u, M, L, now, rng, react);
    if (danger) (goal = danger), (urgent = true);
  }
  if (!goal && v) goal = place(S, u, M, L, v, d, clear, mates, foes, share, now, rng);
  if (!goal && m.ring) goal = m.ring;
  if (!goal) goal = { x: M.side * 4, z: 0 };
  const metres = gap(b, goal);
  if (metres > 0.5) go(around(S, b, goal, c.radius + 0.25), Math.min(1, metres / 1.2));
  dodgeEggs(S, u, M, L, out, rng);
  if (v && d < 14) face(v.body);
  else if (out.input.x || out.input.z) out.input.yaw = Math.atan2(out.input.x, out.input.z);

  // ---- which button?
  out.input.strike = !!v && rng() < L.strike + 0.15;
  const quiet = u.hushedAt && now - u.hushedAt < BOT_MANNERS.afterHush * 1000;

  // Hush: every cast is judged once, after the time a person would need.
  for (const e of foes) {
    const cast = e.cast;
    if (!cast) continue;
    const key = e.i + ':' + Math.round(cast.at), a = ability(u.cls, 'hush');
    M.casts[key] ??= { will: rng() < L.hush, at: cast.at + react * 0.8 };
    const plan = M.casts[key], reachable = gap(b, e.body) <= a.range + (a.range < 5 ? 1.4 : 0) && (a.range < 5 || sight(m.arena, b.x, b.z, e.body.x, e.body.z));
    if (plan.will && now >= plan.at && now < cast.at + cast.ms && ready('hush') && !u.cast) {
      if (reachable) push('hush', e);
      else if (a.range < 5 && gap(b, e.body) < 8) go(around(S, b, e.body, c.radius));
    }
  }
  if (Object.keys(M.casts).length > 12) M.casts = {};

  // The ultimate, at the moment of its level.
  if (u.hype >= 100 && v && d < 14 && !u.cast) {
    const near = foes.filter((e) => gap(e.body, b) < 12).length;
    if (L.ult === 'full' || (L.ult === 'crowd' && (near >= 2 || foes.length === 1 || share < 0.4)) || (L.ult === 'moment' && (v.mark || v.hp / v.hpMax < 0.5 || share < 0.45))) push('ult', v);
  }

  if (v && !u.cast) {
    fightButtons(S, u, M, L, { v, d, clear, person, mates, foes, share, now, rng, ready, push, out, quiet, react, urgent, goal, far });
  }
  // Out of the fire, away from the axe.
  if (!out.press && urgent && ready('dash') && !u.cast && u.cls !== 'rogue' && rng.chance(L.dodge * 0.4)) push('dash', null, { x: out.input.x, z: out.input.z });

  // Show off. Bad timing is part of it.
  if (u.stats.takedowns > M.takedowns) {
    M.takedowns = u.stats.takedowns;
    if (rng.chance(M.mood === 'showoff' ? 0.85 : 0.4)) M.flexAt = Math.min(M.flexAt, now + 500);
    if (rng.chance(0.3)) out.say = 'nice';
  }
  if (now > M.flexAt && u.ready.flex <= now && !u.cast && !urgent && foes.some((e) => gap(e.body, b) < 19) && (d > 7 || rng.chance(0.1))) {
    M.flexEnd = now + 1500;
    M.flexAt = now + BOT_MOODS[M.mood].flex * 1000 * rng.range(0.7, 1.5);
  }
  if (now < M.flexEnd && !out.press) {
    out.input.flex = true;
    out.input.x = out.input.z = 0;
    out.input.strike = false;
  }
  if (share < 0.3 && now > M.sayAt && mates.some(human) && rng.chance(0.12)) (M.sayAt = now + 9000), (out.say = 'help');
  if (now < M.sayAt - 7000) out.say = null;
  if (out.say) M.sayAt = Math.max(M.sayAt, now + 7000);
  return out;
}

/** Nearest, weakest, marked. Never three bots on one person. */
function pickTarget(S, u, M, L, foes, now, rng) {
  const old = M.target == null ? null : foes.find((v) => v.i === M.target);
  if (old && now < M.swapAt) return old;
  const mine = S.slots.filter((o) => o !== u && o.team === u.team && o.isBot && fighting(o));
  let best = null, top = -1e9;
  for (const v of foes) {
    const d = gap(u.body, v.body), on = mine.filter((o) => o.mind?.target === v.i).length;
    let score = -d * 0.9 + (1 - v.hp / v.hpMax) * 9 * (0.5 + L.focus) + (v === old ? 3 : 0) + rng.range(0, 2);
    if (v.mark) score += 3 * L.combo;
    if (v.cluck) score -= 20;
    if (on) score += v.isBot ? 2.5 * L.focus : on >= BOT_MANNERS.maxFocus ? -40 : rng.chance(L.focus) ? 1.5 : -7;
    if (!sight(S.m.arena, u.body.x, u.body.z, v.body.x, v.body.z)) score -= 4;
    if (S.m.ring && gap(v.body, S.m.ring) < RING.radius + 1) score += 6;
    if (M.mood === 'headhunter' && S.m.king === v.i) score += 8;
    if (score > top) (top = score), (best = v);
  }
  if (M.mood === 'bodyguard') {
    // Whoever bothers the weakest friend is the one.
    const friend = S.slots.filter((o) => o !== u && o.team === u.team && human(o) && fighting(o)).sort((p, q) => p.hp / p.hpMax - q.hp / q.hpMax)[0];
    const pest = friend && nearest(foes, friend.body, 7);
    if (pest && mine.filter((o) => o.mind?.target === pest.i).length < BOT_MANNERS.maxFocus) best = pest;
  }
  M.target = best?.i ?? null;
  M.swapAt = now + rng.range(1500, 3600);
  return best;
}

/** Walk around pillars instead of into them. */
function around(S, from, to, radius) {
  const s = blocking(S.m.arena, from.x, from.z, to.x, to.z, radius);
  if (!s || gap(to, s) < s.r + radius) return unit(to.x - from.x, to.z - from.z);
  const d = gap(from, s) || 1, r = s.r + radius + 0.35, dir = unit(s.x - from.x, s.z - from.z);
  if (d <= r + 0.05) {
    // Already touching: slide along the side that leads to the goal.
    const t = { x: -dir.z, z: dir.x }, k = t.x * (to.x - from.x) + t.z * (to.z - from.z) >= 0 ? 1 : -1;
    return unit(t.x * k - dir.x * 0.15, t.z * k - dir.z * 0.15);
  }
  const a = Math.asin(Math.min(1, r / d)), base = Math.atan2(dir.x, dir.z), left = base + a + 0.05, right = base - a - 0.05, goal = Math.atan2(to.x - from.x, to.z - from.z);
  const yaw = angleOff(left, goal) < angleOff(right, goal) ? left : right;
  return { x: Math.sin(yaw), z: Math.cos(yaw) };
}

/** Shapes on the ground that will hurt soon. @returns {{x:number,z:number}|null} a safer place */
function dangers(S, u, M, L, now, rng, react) {
  const b = u.body;
  for (const z of S.zones) {
    if (z.team === u.team || (z.by != null && z.by === u.i)) continue;
    const key = 'z' + z.id;
    M.dodge[key] ??= { will: rng() < L.dodge, at: z.at + react * 0.45 };
    if (!M.dodge[key].will || now < M.dodge[key].at) continue;
    const d = gap(b, z);
    if (d > z.r + 0.8 || (z.shape === 'cone' && d > 1.5 && angleOff(z.yaw, angleTo(z, b)) > z.angle / 2 + 0.25)) continue;
    if (z.shape === 'cone') {
      const side = Math.sin(angleTo(z, b) - z.yaw) >= 0 ? 1 : -1, yaw = z.yaw + side * (Math.PI / 2);
      return { x: b.x + Math.sin(yaw) * 5, z: b.z + Math.cos(yaw) * 5 };
    }
    const away = d < 0.3 ? unit(M.side, 1) : unit(b.x - z.x, b.z - z.z);
    return { x: b.x + away.x * 5, z: b.z + away.z * 5 };
  }
  for (const t of S.things) {
    const d = gap(b, t);
    if (t.kind === 'barrel' && t.team !== u.team && d < 8) {
      const ahead = (b.x - t.x) * t.vx + (b.z - t.z) * t.vz;
      if (ahead < 0 || (M.dodge['b' + t.id] ??= rng() < L.dodge * 0.8) === false) continue;
      const v = unit(t.vx, t.vz), side = (b.x - t.x) * v.z - (b.z - t.z) * v.x >= 0 ? 1 : -1;
      if (Math.abs((b.x - t.x) * v.z - (b.z - t.z) * v.x) < 1.9) return { x: b.x + v.z * side * 4, z: b.z - v.x * side * 4 };
    }
    if ((t.kind === 'flame' || t.kind === 'cloud') && t.team !== u.team && d < t.state / 2 + 0.4 && rng() < L.dodge) {
      const away = d < 0.2 ? unit(M.side, 0.5) : unit(b.x - t.x, b.z - t.z);
      return { x: b.x + away.x * 4, z: b.z + away.z * 4 };
    }
  }
  // The spinning axe: leave.
  for (const e of enemies(S, u)) if (e.cast?.channel && gap(e.body, b) < 5.6 && !CLASSES[u.cls].melee && now - e.cast.at > react * 0.5) {
    const away = unit(b.x - e.body.x, b.z - e.body.z);
    return { x: b.x + away.x * 5, z: b.z + away.z * 5 };
  }
  if (Object.keys(M.dodge).length > 30) M.dodge = {};
  return null;
}

/** Where a fighter wants to stand. */
function place(S, u, M, L, v, d, clear, mates, foes, share, now, rng) {
  const b = u.body, m = S.m, melee = CLASSES[u.cls].melee, t = v.body;
  if (now > M.sideAt) (M.side = rng.sign()), (M.sideAt = now + rng.range(1200, 3400));
  const food = S.things.find((o) => o.kind === 'drumstick' && o.y < 3);
  if (food && share < 0.75 && gap(b, food) < (share < 0.4 ? 22 : 11)) return food;
  // Badly hurt: a few seconds behind a pillar.
  if (share < 0.28 && now > M.flee && mates.length && L.dodge > 0.7 && rng.chance(0.3)) M.flee = now + rng.range(2200, 4200), (M.fled = (M.fled ?? 0) + 1);
  if (now < M.flee && (M.fled ?? 0) < 3) {
    const near = nearest(foes, b), spots = ARENAS[m.arena].solids.filter((s) => s.r >= 2 && Math.hypot(s.x, s.z) < S.fire - 3).map((s) => {
      const w = unit(s.x - near.body.x, s.z - near.body.z);
      return { x: s.x + w.x * (s.r + 1.2), z: s.z + w.z * (s.r + 1.2) };
    }).filter((p) => inside(p.x, p.z, 1.2));
    const spot = spots.sort((p, q) => gap(p, b) - gap(q, b))[0];
    if (spot && gap(spot, b) < 20) return spot;
  }
  if (m.ring) {
    // The circle decides. Whoever can shoot does it from inside.
    const next = m.ring.next && m.ring.at - now < 3500 ? { x: m.ring.next[0], z: m.ring.next[1] } : m.ring, out = gap(b, next);
    if (out > RING.radius - 1.5 && (out > RING.radius + 5 || d > 5 || rng.chance(0.6))) return { x: next.x + M.side * 1.5, z: next.z + (u.i % 3) - 1 };
    if (gap(t, next) > RING.radius + 3) return { x: next.x + M.side * 2.2, z: next.z + ((u.i * 2) % 5) - 2 };
  }
  if (M.mood === 'bodyguard') {
    const friend = mates.filter(human).sort((p, q) => p.hp / p.hpMax - q.hp / q.hpMax)[0];
    if (friend && gap(friend.body, b) > BOT_MOODS.bodyguard.near && gap(friend.body, t) > 9) return friend.body;
  }
  const w = unit(b.x - t.x, b.z - t.z), side = { x: -w.z * M.side, z: w.x * M.side };
  if (melee) {
    const keep = reach(u.cls, 'strike', u.boons) * 0.62;
    // The rogue wants the back.
    if (u.cls === 'rogue' && d < 6) return { x: t.x - Math.sin(t.yaw) * keep * 0.8, z: t.z - Math.cos(t.yaw) * keep * 0.8 };
    if (d > keep + 1.6) return { x: t.x + w.x * keep, z: t.z + w.z * keep };
    return { x: t.x + w.x * keep + side.x * 1.6, z: t.z + w.z * keep + side.z * 1.6 };
  }
  const like = u.cls === 'shaman' ? 9.5 : 12, close = nearest(foes, b);
  if (!clear) {
    // Lost him behind a pillar: walk until he is in sight.
    return { x: t.x + side.x * 5, z: t.z + side.z * 5 };
  }
  const threat = close && gap(close.body, b) < 6 && CLASSES[close.cls].melee ? close : null;
  if (threat) {
    const a = unit(b.x - threat.body.x, b.z - threat.body.z), p = { x: b.x + a.x * 5 + side.x * 3.5, z: b.z + a.z * 5 + side.z * 3.5 };
    return inside(p.x, p.z, 3) && Math.hypot(p.x, p.z) < S.fire - 2 ? p : { x: b.x * 0.3 + side.x * 6, z: b.z * 0.3 + side.z * 6 };
  }
  const p = { x: t.x + w.x * like + side.x * 3, z: t.z + w.z * like + side.z * 3 };
  return inside(p.x, p.z, 2.5) && Math.hypot(p.x, p.z) < S.fire - 2 ? p : { x: p.x * 0.6, z: p.z * 0.6 };
}

function dodgeEggs(S, u, M, L, out, rng) {
  const b = u.body;
  for (const t of S.things) {
    if ((t.kind !== 'egg' && t.kind !== 'goldegg') || t.y > 1) continue;
    const dx = t.x - b.x, dz = t.z - b.z, d = Math.hypot(dx, dz);
    if (d > 3 || d < 0.1 || (dx * out.input.x + dz * out.input.z) / d < 0.6) continue;
    if ((M.dodge['e' + t.id] ??= rng() >= L.eggs) === false) continue;
    const side = dx * out.input.z - dz * out.input.x > 0 ? -1 : 1, x = out.input.x, z = out.input.z;
    out.input.x = x * 0.55 + z * side * 0.85;
    out.input.z = z * 0.55 - x * side * 0.85;
    return;
  }
}

function fightButtons(S, u, M, L, o) {
  const { v, d, clear, person, mates, foes, share, now, rng, ready, push, out, quiet, react, urgent } = o, b = u.body, cls = u.cls, arena = S.m.arena;
  const smash = ability(cls, 'smash'), mark = ability(cls, 'mark'), big = ability(cls, 'big');
  const smashes = d <= reach(cls, 'smash', u.boons) + (smash.shape === 'target' ? 1.2 : -0.2) && u.form === 'fighter';

  // ---- Smash. A marked enemy is a present, a person gets it first.
  if (ready('smash') && !out.press && smashes) {
    const age = v.mark ? now - (v.mark.until - 6000) : 0, mineIs = v.mark?.by === u.i, owner = v.mark ? S.slots[v.mark.by] : null;
    const leave = person && v.hp / v.hpMax < 0.12 && now - (M.leftAt ?? 0) > 6000 ? ((M.leaveTo = M.leaveTo > now ? M.leaveTo : now + BOT_MANNERS.leaveKill * 1000), true) : false;
    let yes = false;
    if (v.mark && !(leave && M.leaveTo > now)) {
      if (mineIs) yes = !person || age > BOT_MANNERS.holdSmash * 1000;
      else if (owner && owner.team === u.team) yes = age > react * 0.5; // somebody marked it for me
      else yes = true;
    } else if (!v.mark) {
      const others = smash.shape === 'target' ? 1 : foes.filter((e) => gap(e.body, b) < smash.range).length;
      M.plain ??= rng() > L.combo;
      if ((M.plain || others >= 2 || (u.ready.mark - now > 3500 && rng.chance(0.3)) || v.hp < smash.damage * 1.1) && rng.chance(0.6)) yes = true;
    }
    if (yes) {
      delete M.plain;
      return push('smash', v);
    }
  }
  // ---- Mark. Never over the mark of a friend.
  if (ready('mark') && !out.press && !v.mark && clear && d <= mark.range + (mark.range < 5 ? 1 : 0) && rng.chance(0.75)) {
    push('mark', v);
    if (person && now > M.sayAt && rng.chance(0.5)) out.say = 'smash';
    return;
  }
  // ---- Break shields and finish: nothing special, strikes do that.
  // ---- the Big One
  if (ready('big') && !out.press && !quiet && !urgent) {
    const close = foes.filter((e) => CLASSES[e.cls].melee && gap(e.body, b) < 4.5).length;
    if (cls === 'warrior' && foes.filter((e) => gap(e.body, b) < 4.4).length >= (foes.length > 1 && rng.chance(0.8) ? 2 : 1) && rng.chance(0.5)) return push('big', v);
    if (cls === 'shaman' && clear && d < big.range - 1 && (!close || rng.chance(0.3)) && rng.chance(0.45)) return push('big', v);
    if (cls === 'rogue' && d < 3 && u.hp > u.hpMax * 0.3 && rng.chance(v.hype > 30 ? 0.35 : 0.08)) return push('big', v);
    if (cls === 'mage' && (!close || rng.chance(0.35)) && rng.chance(0.4)) {
      // The bird is somebody we are not hitting right now, or the one who runs at me.
      const other = foes.filter((e) => e !== v && gap(e.body, b) < big.range - 1 && sight(arena, b.x, b.z, e.body.x, e.body.z)).sort((p, q) => gap(p.body, b) - gap(q.body, b))[0];
      const bird = other ?? (share < 0.6 || v.hp / v.hpMax > 0.5 ? v : null);
      if (bird && gap(bird.body, b) < big.range - 1 && clear) return push('big', bird);
    }
    if (cls === 'paladin' && S.dampen < 0.85) {
      const weak = [u, ...mates.filter((f) => gap(f.body, b) < big.range - 1)].sort((p, q) => p.hp / p.hpMax - q.hp / q.hpMax)[0];
      if (weak.hp / weak.hpMax < 0.66 && (close < 2 || rng.chance(0.4)) && rng.chance(0.6)) return push('big', v);
    }
  }
  // ---- Dash: in for the axe, out for the staff
  if (ready('dash') && !out.press && u.until.root <= now) {
    const a = ability(cls, 'dash'), dir = unit(v.body.x - b.x, v.body.z - b.z);
    if ((cls === 'warrior' || cls === 'paladin') && d > 5 && d < a.range - 0.3 && !blocking(arena, b.x, b.z, v.body.x, v.body.z, 0.6) && share > 0.25 && rng.chance(0.5)) return push('dash', v, dir);
    if (cls === 'rogue' && d > 4.5 && d < a.range && share > 0.3 && !u.faded && rng.chance(0.45)) return push('dash', v, dir);
    if (!CLASSES[cls].melee) {
      const threat = nearest(foes.filter((e) => CLASSES[e.cls].melee), b, 4.2);
      if (threat && rng.chance(0.35)) {
        let away = unit(b.x - threat.body.x, b.z - threat.body.z);
        const p = { x: b.x + away.x * a.range, z: b.z + away.z * a.range };
        if (!inside(p.x, p.z, 2) || Math.hypot(p.x, p.z) > S.fire - 1) away = unit(-b.x + away.z * 4, -b.z - away.x * 4);
        return push('dash', threat, away);
      }
    }
  }
  if (S.m.ring && ready('dash') && !out.press && gap(b, S.m.ring) > 14 && cls !== 'rogue' && rng.chance(0.3)) push('dash', null, { x: out.input.x, z: out.input.z });
}

/** After the round: dance, hop, make noise. */
function party(S, u, M, now, rng, out) {
  if (now > M.sideAt) (M.side = rng.range(-3, 3)), (M.sideAt = now + rng.range(700, 2400)), (M.feet = rng.chance(0.4) ? 0.6 : 0);
  if (u.form === 'chicken' || S.m.winner !== u.team) {
    out.input.x = Math.sin(M.side) * M.feet;
    out.input.z = Math.cos(M.side) * M.feet;
    out.input.yaw = M.side;
  }
  if (Math.hypot(u.body.x, u.body.z) > 24) (out.input.x = -u.body.x / 30), (out.input.z = -u.body.z / 30);
  if (u.form === 'chicken' && rng.chance(0.08)) out.press = { button: rng.chance(0.6) ? 'hush' : 'dash', seen: now, target: null, yaw: M.side, x: Math.sin(M.side), z: Math.cos(M.side) };
  else if (u.form === 'fighter' && S.m.winner === u.team && M.side > 1.2) out.input.flex = true;
  return out;
}

export const TEMPO = (level) => (BOT_LEVELS[level] ?? BOT_LEVELS.gladiator).think;
export { ROUND };
