// Bodies that are not in control of themselves: stumbling, slipping, lying, flying, carried, pulled. Clerks and npcs share this file.
// Rule of the house: nobody is without control for longer than TUNE.down.max in one go, no matter how many people hit them.
import { ACT, CS, FX, HOLD, NS, isFree } from '../protocol.js';
import { NPC, NPCS, isAnimal, isBoss } from '../data/people.js';
import { SPILLS, THING, massOf } from '../data/goods.js';
import { TUNE } from '../data/tune.js';
import { collide, turnTo } from './body.js';
import { fact } from './emit.js';
import { sure, spillAt } from './feet.js';
import { inBox } from './layout.js';
import { clerkOf, has, mem, modOf, npcOf } from './state.js';
import { addItem } from './items.js';
import { pushRack } from './racks.js';
import { hopIn } from './carts.js';

/** Is this body a clerk? Npcs have a kind. */
export const isClerk = (body) => body.kind === undefined;
/** Does this npc decide for itself right now? False while it stumbles, flies, slips, lies or is carried: then core moves it. */
export const npcFree = (n) => n.st < NS.STUMBLE || n.st > NS.SLIP;
export const inControl = (b) => (isClerk(b) ? isFree(b.st) || b.st === CS.RIDE || b.st === CS.BIG || b.st === CS.NAP : npcFree(b));
export const who = (b) => (isClerk(b) ? { who: b.id, npc: -1 } : { who: -1, npc: b.id });
/** What a pose looks like for a moment. Seconds stay below the cooldown of the verb, so the same pose can start again. */
export function act(c, what, seconds = 0.3) {
  c.act = what;
  c.actT = seconds;
}
const G = TUNE.throw.gravity;
const clerkState = { STUMBLE: CS.STUMBLE, SLIP: CS.SLIP, DOWN: CS.DOWN, FLY: CS.FLY, CARRIED: CS.CARRIED, TUG: CS.TUG };
const npcState = { STUMBLE: NS.STUMBLE, SLIP: NS.SLIP, DOWN: NS.DOWN, FLY: NS.FLY, CARRIED: NS.CARRIED, TUG: NS.STUMBLE };

/** Is `by` a colleague of this clerk? In Clerk of the Month everybody is a rival. */
export const friends = (S, c, by) => {
  const o = by >= 0 && by !== c.id ? clerkOf(S, by) : null;
  return !!o && o.team === c.team && S.round.mode !== 'month';
};

/** Take control away. @returns {boolean} false when this body has had enough for now */
export function lose(S, b, name, seconds) {
  const m = mem(b);
  if (isClerk(b)) {
    if (!m.lost) m.lost = S.t || 1;
    const left = TUNE.down.max - (S.t - m.lost) / 1000;
    seconds = Math.min(seconds, left);
    if (seconds < 0.08) return regain(S, b, true), false;
    b.st = clerkState[name];
    b.f = (b.f + 1) & 7;
    b.wind = 0;
    Object.assign(m, { last: null, ex: 0, ez: 0, lunge: 0, slip: 0 });
  } else b.st = npcState[name];
  b.stT = seconds;
  return true;
}
/** Back on their own feet. hurt: they were down, so give them a break from now on. */
export function regain(S, b, hurt = false) {
  const m = mem(b);
  b.stT = 0;
  b.y = 0;
  // Many small stumbles in a row count like one long fall, so a crowd cannot juggle somebody forever.
  if (m.lost) {
    m.tired = Math.max(0, (m.tired ?? 0) - Math.max(0, m.lost - (m.freeAt ?? 0)) / 2000) + (S.t - m.lost) / 1000;
    if (m.tired > 2) hurt = true;
  }
  if (hurt) m.tired = 0;
  m.freeAt = S.t;
  if (hurt) (m.immR = S.t + TUNE.down.immuneRival * 1000), (m.immF = S.t + TUNE.down.immuneFriend * 1000);
  Object.assign(m, { lost: 0, last: null, ex: 0, ez: 0, esc: 0, slip: 0, hits: null, hops: 0 });
  if (isClerk(b)) {
    b.st = CS.WALK;
    b.f = (b.f + 1) & 7;
    b.by = -1;
  } else b.st = NS.WALK;
  settleBody(S, b);
}
/** A body that was put somewhere by force: into the store, out of the furniture. Never out through the outer wall. */
export function settleBody(S, b) {
  const L = S.layout, r = 1 + TUNE.walk.r, door = L.doors.some((d) => Math.abs(d.z - b.z) < 1.2 && Math.abs(d.x - b.x) < 3);
  if (!door) b.x = Math.max(r, Math.min(L.w - r, b.x));
  b.z = Math.max(r, Math.min(L.d - r, b.z));
  collide(b, TUNE.walk.r, S.core.solids ?? L.solids);
  if (isClerk(b)) b.x = Math.max(TUNE.walk.r, Math.min(L.w - TUNE.walk.r, b.x));
}

/** Lets go of people, carts, big objects and ropes. Goods stay in the hands. */
export function breakHolds(S, b) {
  if (!isClerk(b)) return;
  const h = b.hold;
  if (h && h.k >= HOLD.CLERK) letGo(S, b);
  if (b.st === CS.TUG) for (const t of S.core.tugs ?? []) if (t.a === b.id || t.b === b.id) t.over = b.id;
}
/** The person, cart or object in the hands is free again. gentle: people are put on their feet in front. */
export function letGo(S, c, gentle = true) {
  const h = c.hold;
  if (!h || h.k < HOLD.CLERK) return;
  c.hold = null;
  if (h.k === HOLD.CART) {
    const k = S.carts.find((o) => o.id === h.a);
    if (k && k.by === c.id) (k.by = -1), (k.vx = c.vx * 0.5), (k.vz = c.vz * 0.5);
  } else if (h.k === HOLD.BIG) {
    const g = S.bigs.find((o) => o.id === h.a);
    if (g) g.a === c.id ? (g.a = -1) : g.b === c.id && (g.b = -1);
    if (c.st === CS.BIG) regain(S, c);
  } else {
    const v = h.k === HOLD.CLERK ? clerkOf(S, h.a) : npcOf(S, h.a);
    if (!v || (v.st !== CS.CARRIED && isClerk(v)) || (v.st !== NS.CARRIED && !isClerk(v))) return;
    v.x = c.x + Math.sin(c.yaw) * 0.7;
    v.z = c.z + Math.cos(c.yaw) * 0.7;
    v.vx = v.vz = 0;
    if (gentle) regain(S, v);
  }
}

/** A short loss of control. Things in the hands stay. */
export function stumble(S, body, seconds, by = -1) {
  if (!canHit(S, body, by) || (!isClerk(body) && isBoss(body.kind))) return;
  if (by >= 0) mark(S, body, by);
  if (!isClerk(body) && !npcFree(body) && body.st !== NS.STUMBLE) return;
  breakHolds(S, body);
  lose(S, body, 'STUMBLE', seconds);
}
export function mark(S, body, by) {
  body.by = by;
  body.byT = S.t;
}
/** Can this body be hit at all right now? Somebody who lies, flies, is carried or has just got up cannot. */
export function canHit(S, b, by = -1) {
  if (!isClerk(b)) return b.st !== NS.DOWN && b.st !== NS.FLY && b.st !== NS.CARRIED && b.st !== NS.SLIP && !(S.t < mem(b).immR);
  if ([CS.DOWN, CS.SLIP, CS.FLY, CS.CARRIED, CS.ENTER, CS.AWAY].includes(b.st)) return false;
  const m = mem(b);
  return S.t >= (friends(S, b, by) ? m.immF : m.immR);
}

/**
 * Hit a person. x, z: direction of the push. power from 1: flat on the floor for `seconds`, everything in the hands is dropped.
 * Below 1: a stumble. Below 0.3: only a flinch. Respects the hen suit, TUNE.down.immune* and FRIENDLY FIRE. how: see FACTS.hit.
 * @returns {boolean} true when the body went down
 */
export function knock(S, body, { x = 0, z = 0, power = 1, by = -1, how = 'body', seconds = TUNE.shove.down }) {
  const clerk = isClerk(body), len = Math.hypot(x, z), a = len > 0.01 ? Math.atan2(x, z) : S.rng.range(-Math.PI, Math.PI), dx = Math.sin(a), dz = Math.cos(a);
  if (!clerk && isBoss(body.kind)) return false;
  if (!canHit(S, body, by)) {
    // Still on immune feet: a nudge, nothing more.
    if (clerk && body.st === CS.WALK && power >= 0.3) (body.vx += dx * 2), (body.vz += dz * 2);
    return false;
  }
  if (by >= 0) mark(S, body, by);
  const hen = clerk && (body.fx & FX.HEN);
  if (clerk && S.lobby?.opts?.fire === false && friends(S, body, by)) power = Math.min(power, 0.9);
  if (!clerk) power /= Math.sqrt(NPCS[body.kind]?.mass ?? 1);
  const down = power >= 1 && !hen, m = mem(body);
  if (power < 0.3) {
    fact(S, 'hit', { by, how, ...who(body), down: 0, x: body.x, z: body.z });
    return false;
  }
  if (clerk && body.st === CS.RIDE) leaveCart(S, body);
  if (clerk && body.st === CS.NAP) fact(S, 'nap', { who: body.id, on: 0 });
  breakHolds(S, body);
  if (down && clerk) dropHold(S, body, { x: dx, z: dz });
  const ok = lose(S, body, down ? 'DOWN' : 'STUMBLE', down ? seconds + (clerk ? modOf(S, body).lie ?? 0 : 0) : TUNE.shove.stumble * (hen ? 0.5 : 1));
  const push = TUNE.shove.push * Math.min(1.4, power) * (down ? 1 : 1.15) * (hen ? 1.5 : 1);
  body.vx = dx * push + body.vx * 0.2;
  body.vz = dz * push + body.vz * 0.2;
  body.yaw = down ? body.yaw : turnTo(body.yaw, a + Math.PI, 0.5);
  if (!down) m.dizzy = S.t + 1500;
  fact(S, 'hit', { by, how, ...who(body), down: down && ok ? 1 : 0, x: body.x, z: body.z });
  return down && ok;
}
/** A rider falls or climbs out of the cart. */
export function leaveCart(S, c) {
  for (const k of S.carts) if (k.rider === c.id) k.rider = -1;
  if (c.st === CS.RIDE) regain(S, c);
}

/** Send a person or animal flying. vy about 6 is a normal throw. Whoever is hit gets knocked. */
export function launch(S, body, vx, vy, vz, by = -1) {
  if (!isClerk(body) && isBoss(body.kind)) return;
  if (isClerk(body)) {
    if (body.st === CS.RIDE) leaveCart(S, body);
    breakHolds(S, body);
    dropHold(S, body, { x: vx, z: vz });
  }
  if (by >= 0) mark(S, body, by);
  if (!lose(S, body, 'FLY', 1.6)) return;
  Object.assign(body, { vx, vz, vy });
  if (body.y < 0.1) body.y = 0.1;
  Object.assign(mem(body), { hits: [], to: -1, hops: isClerk(body) && body.fx & FX.HEN ? 2 : 0 });
}

/** Let go of whatever a clerk holds. Goods fall to the floor (with a push: they fly off that way), people and carts are released. */
export function dropHold(S, clerk, push = null) {
  const h = clerk.hold;
  clerk.wind = 0;
  if (!h) return;
  if (h.k >= HOLD.CLERK) return letGo(S, clerk);
  clerk.hold = null;
  const a = push ? Math.atan2(push.x, push.z) : clerk.yaw, sx = Math.sin(a), sz = Math.cos(a);
  const boxes = h.k === THING.BOX && h.a >= 32 ? [TUNE.box.units, Math.max(1, (h.n ?? 10) - TUNE.box.units)] : [h.n ?? 0];
  let id = -1;
  boxes.forEach((n, k) => {
    const wild = push ? 1 : 0;
    const it = addItem(S, {
      t: h.k, a: h.a & 31, n, by: clerk.id, x: clerk.x + sx * 0.25, y: 0.8 + wild * 0.45 + k * 0.5, z: clerk.z + sz * 0.25,
      vx: wild * (sx * 2.4 + S.rng.range(-1.2, 1.2)), vy: 1 + wild * 2.8, vz: wild * (sz * 2.4 + S.rng.range(-1.2, 1.2)), soft: h.k === THING.BOX,
    });
    it.air = false; // dropped is not thrown: nobody catches it by accident
    if (!k) id = it.id;
  });
  fact(S, 'drop', { by: clerk.id, t: h.k, x: clerk.x, z: clerk.z, id });
}

/** The Henrietta suit. seconds 0 takes it off. */
export function wearHen(S, clerk, seconds) {
  if (seconds > 0) {
    if (clerk.hold && (clerk.hold.k === THING.BOX || clerk.hold.k === HOLD.BIG)) dropHold(S, clerk);
    clerk.fx |= FX.HEN;
    if (clerk.st === CS.DOWN) regain(S, clerk);
  } else clerk.fx &= ~FX.HEN;
  (S.core.hen ??= {})[clerk.id] = S.t + seconds * 1000;
}

// ------------------------------------------------------------------------------------------------ carrying people

/** Seconds until somebody wriggles out of a grip */
export function gripTime(S, v) {
  if (isClerk(v)) return TUNE.held.free;
  const base = NPCS[v.kind].wriggle ?? (v.kind === NPC.THIEF ? 5 : v.held === 'fight' ? 9 : 5);
  return S.round.mode === 'rival' && !isAnimal(v.kind) ? base / 2 : base;
}
/** Can c lift v? */
export function canLift(S, c, v) {
  if (v === c || c.hold) return false;
  if (!isClerk(v)) return !isBoss(v.kind) && v.st !== NS.CARRIED && v.st !== NS.FLY;
  if ([CS.CARRIED, CS.FLY, CS.ENTER, CS.AWAY, CS.TUG].includes(v.st)) return false;
  const m = mem(v), safe = friends(S, v, c.id) ? m.immF : m.immR;
  if (S.t < safe) return false;
  // A lift is followed by a flight. Somebody who has lain on the floor for long cannot be taken again.
  return !m.lost || S.t - m.lost < 1200;
}
export function lift(S, c, v) {
  if (isClerk(v)) {
    if (v.st === CS.RIDE) leaveCart(S, v);
    if (v.st === CS.NAP) fact(S, 'nap', { who: v.id, on: 0 });
    breakHolds(S, v);
    if (v.hold) dropHold(S, v);
  } else v.held = v.st === NS.FIGHT ? 'fight' : '';
  mark(S, v, c.id);
  if (!lose(S, v, 'CARRIED', 9)) return false;
  c.hold = { k: isClerk(v) ? HOLD.CLERK : HOLD.NPC, a: v.id };
  Object.assign(mem(v), { esc: 0, held: S.t });
  Object.assign(mem(c), { spin: 0, spinYaw: c.yaw });
  act(c, ACT.CATCH, 0.25);
  fact(S, 'lift', { by: c.id, ...who(v), x: v.x, z: v.z });
  return true;
}
/** Everybody who holds somebody: move them along, let them wriggle, whirl them around. */
export function stepCarried(S, dt) {
  for (const c of S.clerks) {
    const h = c.hold;
    if (!h || (h.k !== HOLD.CLERK && h.k !== HOLD.NPC)) continue;
    const v = h.k === HOLD.CLERK ? clerkOf(S, h.a) : npcOf(S, h.a), clerk = h.k === HOLD.CLERK;
    if (!v || v.st !== (clerk ? CS.CARRIED : NS.CARRIED)) {
      c.hold = null;
      continue;
    }
    const m = mem(v), mc = mem(c);
    let turn = Math.abs(c.yaw - mc.spinYaw) % (Math.PI * 2);
    if (turn > Math.PI) turn = Math.PI * 2 - turn;
    mc.spin = Math.max(0, mc.spin * (1 - dt * 0.6) + turn);
    mc.spinYaw = c.yaw;
    Object.assign(v, { x: c.x + Math.sin(c.yaw) * 0.12, z: c.z + Math.cos(c.yaw) * 0.12, y: 1.25, yaw: c.yaw + Math.PI / 2, vx: c.vx, vz: c.vz });
    m.esc += dt * (clerk && v.bot ? 1.7 : 1);
    const free = clerk ? m.esc >= TUNE.held.free && S.t - m.held >= TUNE.held.mashed * 1000 : m.esc >= gripTime(S, v);
    if (free) {
      letGo(S, c);
      fact(S, 'free', { ...who(v), x: v.x, z: v.z });
      stumble(S, c, 0.4);
    }
  }
  for (const v of S.clerks) if (v.st === CS.CARRIED && !S.clerks.some((c) => c.hold?.k === HOLD.CLERK && c.hold.a === v.id)) regain(S, v);
  for (const v of S.npcs) if (v.st === NS.CARRIED && !S.clerks.some((c) => c.hold?.k === HOLD.NPC && c.hold.a === v.id)) regain(S, v);
}

// ------------------------------------------------------------------------------------------------ motion without control

/** One step of a body that slides, lies or flies. Clerks in WALK, RIDE, BIG and carried people are moved elsewhere. */
export function stepForced(S, b, dt) {
  const clerk = isClerk(b), st = b.st;
  if (st === (clerk ? CS.FLY : NS.FLY)) return stepFlight(S, b, dt);
  const slide = clerk ? st === CS.STUMBLE || st === CS.SLIP || st === CS.DOWN : st === NS.STUMBLE || st === NS.SLIP || st === NS.DOWN;
  if (!slide) return;
  const slip = st === (clerk ? CS.SLIP : NS.SLIP), k = Math.exp(-(slip ? 1.6 : 4.2) * dt);
  b.vx = b.vx * k + (S.env.deck || 0) * TUNE.walk.deck * 0.3 * dt;
  b.vz *= k;
  b.x += b.vx * dt;
  b.z += b.vz * dt;
  b.y = Math.max(0, b.y - 4 * dt);
  const hit = collide(b, clerk ? TUNE.walk.r : 0.3, S.core.solids);
  if (hit & 1) b.vx *= -0.2;
  if (hit & 2) b.vz *= -0.2;
  inside(S, b);
  if ((b.stT -= dt) <= 0) regain(S, b, st !== (clerk ? CS.STUMBLE : NS.STUMBLE));
}
/** Clerks stay in the store. Npcs may leave through a door. */
function inside(S, b) {
  const L = S.layout, r = TUNE.walk.r;
  if (!isClerk(b) && L.doors.some((d) => Math.abs(d.z - b.z) < 1.6 && Math.abs(d.x - b.x) < 3)) return;
  b.x = Math.max(r, Math.min(L.w - r, b.x));
  b.z = Math.max(r, Math.min(L.d - r, b.z));
}
function stepFlight(S, b, dt) {
  const clerk = isClerk(b), m = mem(b), hen = clerk && b.fx & FX.HEN;
  b.vy = (b.vy ?? 0) - G * dt;
  const steps = Math.hypot(b.vx, b.vz) * dt > 0.3 ? 2 : 1;
  for (let i = 0; i < steps; i++) {
    b.x += (b.vx * dt) / steps;
    b.z += (b.vz * dt) / steps;
    b.y = Math.max(0, b.y + (b.vy * dt) / steps);
    // Into people
    for (const p of [...S.clerks, ...S.npcs]) {
      if (p === b || p.y > 0.9 || Math.abs(p.x - b.x) > 0.75 || Math.abs(p.z - b.z) > 0.75 || Math.hypot(p.x - b.x, p.z - b.z) > 0.72 || b.y > 1.5) continue;
      const key = isClerk(p) ? p.id : 100 + p.id;
      if (m.hits?.includes(key) || (isClerk(p) && p.id === b.by && b.stT > 1.35)) continue;
      (m.hits ??= []).push(key);
      if (isClerk(p) ? p.st === CS.WALK || p.st === CS.RIDE || p.st === CS.BIG || p.st === CS.STUMBLE : true) knock(S, p, { x: b.vx, z: b.vz, power: hen ? 1.4 : 1.15, by: b.by ?? -1, how: 'body', seconds: TUNE.down.item });
    }
    // Into shelves and walls. Low things pass below, see collide()
    for (const s of S.core.solids) {
      if (s.kind !== 'rack' || b.y > s.h || !inBox(s, b.x, b.z, 0.32)) continue;
      const key = 200 + s.ref, spot = S.layout.racks[s.ref];
      if (m.hits?.includes(key)) continue;
      (m.hits ??= []).push(key);
      pushRack(S, s.ref, TUNE.rack.push.body, spot.axis === 'x' ? b.vz : b.vx, b.by ?? -1);
    }
    const hit = collide(b, clerk ? TUNE.walk.r : 0.3, S.core.solids, b.y);
    const bounce = hen || (has(S, 'bolts', clerk ? b.team : 0) && hit) ? -0.7 : -0.25;
    if (hit & 1) b.vx *= bounce;
    if (hit & 2) b.vz *= bounce;
    inside(S, b);
  }
  // Aimed at a cart, and there it is.
  if (clerk && m.to >= 0 && b.vy < 0 && b.y < 1.3) {
    const k = S.carts.find((o) => o.id === m.to);
    if (k && k.rider < 0 && !k.tip && Math.hypot(k.x - b.x, k.z - b.z) < 0.85) return regain(S, b), hopIn(S, b, k);
  }
  if (b.y > 0 || b.vy > 0) {
    b.stT -= dt;
    if (b.stT > -1) return;
  }
  b.y = 0;
  const hits = (m.hits ?? []).filter((k) => k < 200).length;
  fact(S, 'land', { ...who(b), hits, x: b.x, z: b.z, by: b.by ?? -1 });
  if (m.hops > 0) {
    m.hops--;
    b.vy = 4.4 + m.hops * 1.2;
    b.vx *= 0.75;
    b.vz *= 0.75;
    b.y = 0.05;
    return;
  }
  if (hen) return regain(S, b, true);
  b.vx *= 0.5;
  b.vz *= 0.5;
  lose(S, b, 'DOWN', clerk ? TUNE.down.lie + (modOf(S, b).lie ?? 0) : 1.1);
}

/** Sliding out on something wet. Clerks with a mop or a janitor's apron never do. Called for everybody who walks. */
export function stepSlip(S, b, dt) {
  const clerk = isClerk(b), m = mem(b), speed = Math.hypot(b.vx, b.vz);
  const s = spillAt(S, b.x, b.z);
  if (!s) return void (m.slip = 0);
  if (SPILLS[s.k].kind === 'sticky') return void (m.sticky = S.t + TUNE.walk.stickyFor * 1000 * (clerk ? modOf(S, b).sticky ?? 1 : 1));
  const boss = !clerk && isBoss(b.kind);
  if (speed < (boss ? 1 : TUNE.spill.slipSpeed) || (clerk && (b.fx & FX.HEN || sure(b, modOf(S, b)))) || S.t < m.immR) return;
  if (s === m.puddle) m.slip += dt;
  else {
    // Every puddle gets one roll of the dice: how long can you run through it? Soles make it longer.
    Object.assign(m, { puddle: s, slip: dt });
    m.slipAt = S.rng.range(0.04, TUNE.spill.slipIn) / (clerk ? modOf(S, b).slip ?? 1 : 1);
  }
  if (m.slip < m.slipAt) return;
  m.puddle = null;
  slip(S, b, s);
}
export function slip(S, b, s = null) {
  if (isClerk(b)) {
    if (b.st === CS.RIDE) leaveCart(S, b);
    breakHolds(S, b);
    dropHold(S, b, { x: b.vx, z: b.vz });
  }
  if (s?.by >= 0) mark(S, b, s.by);
  if (!lose(S, b, 'SLIP', TUNE.spill.slipLie + (isClerk(b) ? modOf(S, b).lie ?? 0 : isBoss(b.kind) ? 1.2 : 0))) return;
  fact(S, 'slip', { ...who(b), k: s?.k ?? 5, by: s?.by ?? -1, x: b.x, z: b.z });
}

/** Two clerks who run into each other. */
export function stepBumps(S) {
  const list = S.clerks;
  for (let i = 0; i < list.length; i++)
    for (let k = i + 1; k < list.length; k++) {
      const a = list[i], b = list[k];
      if (a.st !== CS.WALK || b.st !== CS.WALK) continue;
      const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
      if (d > 0.85 || d < 0.01) continue;
      const closing = ((a.vx - b.vx) * dx + (a.vz - b.vz) * dz) / d, ma = mem(a), mb = mem(b);
      if (closing < TUNE.bump.speed || S.t < ma.bumpAt || S.t < mb.bumpAt || ma.lunge > 0 || mb.lunge > 0 || S.t < ma.immF || S.t < mb.immF) continue;
      ma.bumpAt = mb.bumpAt = S.t + 1500;
      fact(S, 'bump', { a: a.id, b: b.id, x: a.x + dx / 2, z: a.z + dz / 2 });
      for (const [c, sign] of [[a, -1], [b, 1]]) {
        if (c.hold?.k === THING.BOX && c.hold.a >= 32) {
          const rest = Math.max(1, (c.hold.n ?? 10) - TUNE.box.units);
          c.hold = { k: THING.BOX, a: c.hold.a & 31, n: TUNE.box.units };
          addItem(S, { t: THING.BOX, a: c.hold.a, n: rest, by: c.id, x: c.x, y: 1.6, z: c.z, vx: (dx / d) * sign * 2, vy: 2, vz: (dz / d) * sign * 2, soft: true });
        }
        if (c.hold?.k === HOLD.CART) continue;
        lose(S, c, 'STUMBLE', TUNE.bump.stumble);
        c.vx = ((dx / d) * sign) * 2.2;
        c.vz = ((dz / d) * sign) * 2.2;
      }
    }
}
void massOf;
