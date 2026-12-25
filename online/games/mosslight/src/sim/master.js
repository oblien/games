// The rulebook and the tool box of every event. Runs only on the host. No DOM, no three.js, no Math.random.
//
// People send where they are and which buttons they hold. Everything that happens BETWEEN players is decided here:
// shots, drops, ducks, tosses, shoves, carried things, pods, points. Locals use the same bodies, tanks and clocks.
//
// Somebody who lost the connection or fell asleep keeps the seat, a Local steers it for a while (seat.auto). `led(q)` is true
// for every body that the host moves, `awake(q)` for everybody who takes part right now.
import { createRng, hash } from '../../../../shared/rng.js';
import { createHistory } from '../../../../shared/interp.js';
import { RULES, SPLASHERS, BREATH, PRANKS, EVENTS, STATS, TWISTS, SCALES, LOCALS } from '../core/content.js';
import { KIND, KINDS, CARRY, NOBODY, LOCK, LIMIT, NET, unstamp, decode, Snapshot } from '../core/protocol.js';
import { newBody, stepBody, stepCar, stepDragon, modsOf, shove, put, mountUp } from '../core/body.js';
import { footing, blocked, clamp, surface } from '../rules/island.js';
import { onDragon } from '../rules/dragon-lands.js';
import { createField } from '../core/field.js';
import { createMind } from './mind.js';
import { clear as ray, arcing } from '../core/ray.js';
import { PRANK, pranksStep, shielded, floating, unbubble } from './pranks.js';

const { sin, cos, hypot, max, min, abs, PI } = Math;
const HANDS = 1.55; // height of a carried duck above the feet
/** Without a connection for this long, or without touching anything for that long, a Local plays for a person. Real ms, no tempo. */
export const LOST = 4000, ASLEEP = 25000;
/** What events may put on a seat for their own time, saved with the event. */
const EXTRAS = ['dry', 'shield', 'coat', 'boots', 'arms', 'dries', 'tank'];
export const led = (q) => q.local >= 0 || q.auto >= 0;
export const awake = (q) => q.here || q.auto >= 0;

export const newStatus = () => ({ form: 'traveller', scale: 0, drops: 0, out: false, safe: false, crown: false, team: 0, role: 0, pace: 1, lock: 0, gun: 0, tank: RULES.tank, prank: 0, carry: 0, holder: NOBODY, score: 0, push: null, warp: null });

/** @returns {import('../core/types.js').SeatState} */
export function newSeat(i, id, name, local = -1) {
  return {
    i, id, name, local, here: true, look: '0000000', glow: 0, team: 0,
    body: newBody(i), st: newStatus(), m: null,
    clock: { cool: 0, idle: 9, duck: 0, fluff: 0, hold: 0, dry: 0, refill: 0, push: 0, big: 0 },
    // Named factors and locks from different sources. settle() multiplies them into the status.
    pace: {}, locks: {}, seen: { grab: -1, prank: -1 }, sent: true, air: null,
    stats: Object.fromEntries(STATS.map((k) => [k, 0])),
  };
}

/**
 * @param {any} s SimState: { world, seats: {id: SeatState}, fest, ev, now }
 * @param {{defs:Record<string, import('../core/types.js').EventDef>, freeShot?:(seat:any, dir:number[]) => void}} hooks
 */
export function createMaster(s, hooks) {
  const field = createField();
  const history = createHistory({ keepMs: 500 });
  const minds = new Map();
  const mods = {};
  const out = []; // fx rows of this step
  const lobs = []; // water balloons in the air
  let slow = 0; // counts to one second
  let rnd = createRng(1);
  s.ev ??= null;

  const seats = () => Object.values(s.seats).sort((a, b) => a.i - b.i);
  const at = (i) => Object.values(s.seats).find((q) => q.i === i);
  const def = () => (s.ev ? hooks.defs[s.ev.doc.id] : null);
  const land = () => field(s.world, s.ev?.doc, s.ev?.decks);
  const fx = (name, ...args) => out.push([name, ...args]);
  const playing = (q) => !!s.ev && s.ev.doc.who.includes(q.i);
  const live = () => !!s.ev && s.now >= s.ev.doc.t0 && s.now < s.ev.doc.t1;
  /** Seconds in this file follow the tempo of the day, distances do not. */
  const canAct = (q) => awake(q) && !(q.st.lock & LOCK.fire) && q.st.holder === NOBODY && (q.st.form === 'traveller' || q.st.form === 'dog') && !q.st.out;

  /* ---------------------------------------------------------------- bodies */

  function warp(q, x, z, yaw = q.body.yaw, y) {
    const h = y ?? footing(land(), x, z, 60);
    put(q.body, x, h, z, yaw);
    if (s.ev && playing(q)) mountUp(q.body, s.ev.doc.ride, s.ev.doc.mounts?.[q.i] ?? 0);
    q.warps = ((q.warps ?? 0) + 1) & 7 || 1;
    q.st.warp = led(q) ? null : { n: q.warps, x, y: h, z, yaw };
    q.st.push = null;
    q.air = null;
    minds.get(q.i)?.forget();
  }
  function push(q, x, y, z, by = NOBODY) {
    if (q.st.form === 'bubble' || q.st.warp) return;
    const k = (q.boots ?? 1) * (q.st.scale === 2 ? 0 : 1);
    if (!k) return;
    x *= k;
    z *= k;
    if (led(q)) shove(q.body, { x, y, z });
    const old = q.st.push;
    // Two shoves between two snapshots become one, otherwise the first would be lost.
    if (old && !q.sent) Object.assign(old, { x: old.x + x, y: max(old.y, y), z: old.z + z });
    else q.st.push = { n: ((q.pushes = (q.pushes ?? 0) + 1) & 7), x, y, z };
    q.sent = false;
    q.clock.push = 0.8;
    if (hypot(x, z) > 8 || y > 5) q.shoved = { by, at: s.now };
  }

  /** A frame of a person's own body. Impossible jumps are answered with a warp back. */
  function accept(q, m) {
    const { st, body: p } = q;
    if (q.auto >= 0) return asleep(q, m);
    if (st.warp) {
      if (m.ack !== st.warp.n) return;
      st.warp = null;
      q.free = 0;
    }
    const when = unstamp(m.t, s.now);
    if (q.m && (m.fire !== q.m.fire || m.grab !== q.m.grab || m.prank !== q.m.prank || m.emote !== q.m.emote || abs(m.aim - q.m.aim) > 0.01 || abs(m.pitch - q.m.pitch) > 0.012 || hypot(m.x - p.x, m.z - p.z) > 0.03)) q.inputAt = s.now;
    // On the island people may travel by map and portal. While something is at stake they may not.
    if (playing(q) && s.fest?.phase !== 'gather' && q.m && st.holder === NOBODY && !flying(q)) {
      const top = m.mode === 'dragon' ? 50 : m.mode === 'car' ? 40 : m.mode === 'fly' ? 27 : 11 * max(1, st.pace);
      const extra = st.push || q.clock.push > 0 ? 34 : 0;
      q.free = min(top * 0.9 + 3, (q.free ?? top) + ((when - (q.when ?? when)) / 1000) * (top * 1.2 + extra));
      const far = hypot(m.x - p.x, m.z - p.z);
      if (far > q.free + 1.5) {
        warp(q, p.x, p.z, p.yaw, p.y);
        return;
      }
      q.free -= far;
    }
    q.when = when;
    q.m = m;
    embody(p, m);
    p.walk += min(0.2, 1 / NET.inputHz) * hypot(m.vx, m.vz);
    remember(q, when);
    if (q.seen.grab < 0) {
      q.seen.grab = m.grab;
      q.seen.prank = m.prank;
    }
  }
  /** A frame of the network becomes the body it was made from. */
  function embody(p, m) {
    Object.assign(p, { x: m.x, y: m.y, z: m.z, yaw: m.yaw, aim: m.aim, pitch: m.pitch, vx: m.vx, vy: m.vy, vz: m.vz, grounded: m.grounded, boost: m.boost ? 1 : 0, armed: m.armed, cast: m.cast, fire: m.fire, emote: m.emote });
    p.flying = m.mode === 'fly' || m.mode === 'dragon';
    p.glide = m.mode === 'glide';
    p.wet = m.mode === 'swim';
    p.dragon = m.mode === 'dragon' ? (m.dragon ?? 0) : -1;
    p.vehicle = (m.mode === 'car' || m.mode === 'rider') && m.car ? m.car.id : -1;
    p.rider = m.mode === 'rider';
    if (m.car) Object.assign(p, { speed: hypot(m.vx, m.vz) * (cos(m.car.slip) * -m.vz + sin(m.car.slip) * m.vx < 0 ? -1 : 1), steer: m.car.steer, slip: m.car.slip, brake: m.car.brake });
  }

  /* ------------------------------------------- somebody is away or fell asleep */

  /** A Local plays for this person from now on. Name, slot, side and score stay. */
  function lend(q) {
    const used = new Set(seats().map((o) => (o.local >= 0 ? o.local : o.auto)));
    q.auto = max(0, LOCALS.findIndex((_, k) => !used.has(k)));
    q.autoAt = s.now;
    q.sure = false;
    q.st.warp = null;
    q.body.fire = false;
    q.body.flightHeight = q.body.y;
    minds.delete(q.i);
  }
  /** Frames while a Local plays. The person's page shows the host's copy and says busy until the first real input. */
  function asleep(q, m) {
    q.m = m;
    Object.assign(q.seen, { grab: m.grab, prank: m.prank });
    if (m.busy) q.sure = true;
    // A page that does not know yet that somebody plays for it also says "not busy": believe that only after a while.
    else if (q.here && (q.sure || s.now - q.autoAt > 1500)) wake(q);
  }
  function wake(q) {
    if (!(q.auto >= 0)) return;
    const { x, y, z, yaw } = q.body, height = q.body.flightHeight;
    delete q.auto;
    minds.delete(q.i);
    q.inputAt = s.now;
    warp(q, x, z, yaw, y);
    if (onDragon(q.body)) q.body.flightHeight = height;
  }
  /** Who has not touched anything for a while, or is gone, does not have to lose because of it. */
  function watch(q) {
    if (q.local >= 0 || q.auto >= 0 || q.st.out || !playing(q) || EVENTS[s.ev.doc.id].type === 'inter') return;
    if (q.here ? q.when && s.now - max(q.inputAt ?? 0, s.ev.doc.t0) > ASLEEP : s.now - (q.lostAt ?? s.now) > LOST) lend(q);
  }
  /** The last second of a body by its owner's clock. */
  function remember(q, t) {
    const { x, y, z, vy, grounded } = q.body, trail = (q.trail ??= []);
    trail.push({ t, x, y, z, vy, grounded });
    if (trail.length > 34) trail.shift();
  }
  function past(q, ms) {
    const list = q?.trail ?? [];
    let a = list[0];
    for (const b of list) {
      if (b.t > ms && b !== a) {
        const k = clamp((ms - a.t) / (b.t - a.t || 1), 0, 1), near = k < 0.5 ? a : b;
        return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k, vy: near.vy, grounded: near.grounded };
      }
      a = b;
    }
    return a ?? q?.body;
  }
  const flying = () => !!s.fest?.fly && s.now < s.fest.fly.t0 + s.fest.fly.ms + 400;

  function stepLocal(q, dt) {
    if (flying()) return;
    const d = def(), p = q.body, mind = mindOf(q.i);
    if (q.st.holder !== NOBODY) return;
    let want = null;
    mind.begin(dt);
    if (live() && playing(q) && !q.st.out && d.think) want = d.think(g, q, dt);
    want ??= mind.idle();
    mind.habits?.(want, dt); // unfinished: small habits of the Locals are not written yet
    modsOf(q.st, s.fest?.twist, s.ev?.doc.rules, mods);
    const x = p.x, y = p.y, z = p.z;
    if (p.vehicle >= 0) stepCar(p, want, mods, dt, land(), traffic(q));
    else if (onDragon(p)) stepDragon(p, want, mods, dt, land());
    else stepBody(p, want, mods, dt, land());
    p.vx = (p.x - x) / dt;
    p.vz = (p.z - z) / dt;
    p.vy = p.vehicle >= 0 || p.flying ? p.vy : (p.y - y) / dt > 0 || !p.grounded ? p.vy : 0;
    if (want.aim !== undefined) p.aim = want.aim;
    else p.aim = p.yaw;
    p.pitch = want.pitch ?? 0;
    p.fire = !!want.fire;
    p.armed = p.fire || !!want.armed;
    p.emote = want.emote ?? 0;
    if (want.yaw !== undefined && p.vehicle < 0 && !onDragon(p)) p.yaw = want.yaw;
    if (want.grab) pressGrab(q);
    if (want.prank) pressPrank(q);
  }
  const traffic = (q) => seats().filter((o) => o !== q && o.body.vehicle >= 0 && !o.body.rider).map((o) => o.body);

  /* --------------------------------------------------------------- splashes */

  function splash(q, by, drops = 1) {
    const { st } = q, from = at(by);
    if (st.safe || st.form !== 'traveller' || st.holder !== NOBODY || st.out) return false;
    if (from) from.stats.hits++;
    st.drops = min(7, st.drops + drops);
    q.clock.dry = q.dries ?? RULES.dropDries;
    fx('hit', by, q.i, st.drops);
    if (st.drops < skin(q)) return false;
    duck(q, by);
    return true;
  }
  /** Drops until somebody is a duck: three, with a raincoat or on the short side four, as a giant six. */
  const skin = (q) => (q.st.scale === 2 ? 6 : (q.coat ?? RULES.drops));
  function duck(q, by = NOBODY, seconds = RULES.duckTime) {
    const { st } = q, from = at(by);
    if (st.form === 'heckler' || st.form === 'watch') return;
    release(q);
    drop(q);
    if (st.scale === 2) (st.scale = 0), (q.clock.big = 0), delete q.pace.big;
    Object.assign(st, { form: 'duck', drops: 0, safe: true });
    q.clock.duck = seconds;
    q.locks.duck = LOCK.fire | LOCK.grab | LOCK.fly;
    q.pace.duck = RULES.duckPace;
    q.stats.ducked++;
    if (from && from !== q) from.stats.ducks++;
    fx('duck', by, q.i);
    if (from && from !== q && from.local >= 0) mindOf(from.i).won(q);
    if (q.local >= 0) mindOf(q.i).lost();
    if (s.ev && playing(q)) def().ducked?.(g, q, from ?? null);
  }
  function fluff(q, quiet) {
    const { st } = q;
    if (st.holder !== NOBODY) {
      const h = at(st.holder);
      release(q);
      if (h && !quiet) push(h, (h.body.x - q.body.x || sin(h.body.yaw)) * 4, 2, (h.body.z - q.body.z || cos(h.body.yaw)) * 4, q.i);
    }
    if (st.form === 'duck' || st.form === 'bubble') st.form = 'traveller';
    delete q.locks.duck;
    delete q.pace.duck;
    st.safe = true;
    q.freed = s.now;
    q.clock.duck = 0;
    q.clock.fluff = RULES.fluffTime;
    if (!quiet) fx('fluff', q.i);
    if (s.ev && playing(q)) def().fluffed?.(g, q);
  }

  const dir = (p) => [sin(p.aim) * cos(p.pitch), sin(p.pitch), -cos(p.aim) * cos(p.pitch)];
  /** Shots and shoves stop at hills, trees and blocks. */
  const clear = (x, y, z, dx, dy, dz, far) => ray(land(), x, y, z, dx, dy, dz, far);
  function shoot(q) {
    // On a dragon the same button is breath: long, wide, always one straight ray.
    const p = q.body, breath = onDragon(p), gun = breath ? BREATH : SPLASHERS[q.st.gun], [dx, dy, dz] = dir(p), size = SCALES[q.st.scale];
    const x = p.x, y = p.y + (p.vehicle >= 0 ? 1.5 : breath ? 4 : RULES.muzzle * size), z = p.z;
    // Hits are judged against what this player saw: their frame's time minus the display delay of others.
    const then = !led(q) && q.when ? history.at(clamp(q.when - NET.viewDelay, s.now - 450, s.now)) : null;
    const wide = breath ? BREATH.radius : (TWISTS[s.fest?.twist]?.radius ?? RULES.bodyRadius), cone = gun.cone ? cos((gun.cone * PI) / 360) : 0;
    let best = null, d = gun.reach;
    const hits = [];
    for (const o of seats()) {
      if (o === q || !awake(o) || o.st.holder !== NOBODY || o.st.form === 'watch' || (s.ev && playing(q) !== playing(o))) continue;
      const b = then?.get(o.i) ?? o.body, r = wide * (o.st.scale === 2 ? 1.8 : 1) + (o.body.vehicle >= 0 ? 0.9 : 0);
      const u = b.x - x, v = b.y + (onDragon(o.body) ? 2.5 : 1.12 * SCALES[o.st.scale]) - y, w = b.z - z, along = u * dx + v * dy + w * dz, dist = hypot(u, v, w);
      if (cone) {
        if (dist < gun.reach && along > dist * cone && clear(x, y, z, u / dist, v / dist, w / dist, dist) >= dist) hits.push(o);
        continue;
      }
      if (along < 0.15 || along > d || dist * dist - along * along > r * r) continue;
      best = o;
      d = along;
    }
    const ent = live() && playing(q) ? def().target?.(g, x, y, z, dx, dy, dz, cone ? gun.reach : d) : null;
    if (ent && ent.d <= d) {
      best = null;
      d = ent.d;
    }
    // A bubble that still looks for somebody can be popped in the air.
    const soap = s.ev && playing(q) ? floating(g, x, y, z, dx, dy, dz, cone ? gun.reach : d) : null;
    if (soap) return g.remove(soap, true);
    if (gun.arc) return lob(q, gun, x, y, z, dx, dy, dz);
    if (!cone) {
      const free = clear(x, y, z, dx, dy, dz, d);
      if (free < d - 0.3) best = null;
      else if (best) hits.push(best);
      if (ent && free >= ent.d - 0.6) def().splash?.(g, q, null, { x: x + dx * ent.d, y: y + dy * ent.d, z: z + dz * ent.d, ent: ent.ent });
    } else if (ent) def().splash?.(g, q, null, { x: x + dx * ent.d, y: y + dy * ent.d, z: z + dz * ent.d, ent: ent.ent });
    for (const o of hits) soak(q, o, gun, dx, dz);
  }
  /** Water arrives at somebody. */
  function soak(q, o, gun, dx, dz, drops = gun.drops) {
    const b = o.body, hit = { x: b.x, y: b.y + 1.1, z: b.z, ent: null };
    if (o.st.form === 'bubble') {
      if (unbubble(g, o) && s.ev && playing(q)) def().freed?.(g, o, q);
      return;
    }
    if (s.ev && playing(q) && shielded(g, o, q)) {
      // The umbrella sends it back.
      push(q, -dx * 2, 0, -dz * 2, o.i);
      return void splash(q, o.i, drops);
    }
    if (s.ev && playing(q) && def().splash?.(g, q, o, hit)) return;
    const friend = q.st.team && q.st.team === o.st.team, len = hypot(dx, dz) || 1;
    push(o, (dx / len) * gun.push * (friend ? 0.5 : 1), gun.push > 6 ? 3.2 : 0, (dz / len) * gun.push * (friend ? 0.5 : 1), q.i);
    if (friend) {
      q.stats.friendly++;
      fx('hit', q.i, o.i, 0);
    } else if (!s.ev || s.ev.doc.id !== 'cloudking') splash(o, q.i, drops);
  }
  /** Balloon Sling: flies in an arc, bursts on the first thing it meets and soaks everybody around. */
  function lob(q, gun, x, y, z, dx, dy, dz) {
    const p = arcing(land(), x, y, z, dx * gun.arc, dy * gun.arc, dz * gun.arc, seats().filter((o) => o !== q && awake(o) && o.st.form !== 'watch' && playing(o) === playing(q)).map((o) => o.body));
    lobs.push({ ...p, by: q.i, gun, at: s.now + p.t * 1000 });
  }
  function burst(l) {
    const q = at(l.by);
    if (!q || !s.ev) return;
    fx('pop', +l.x.toFixed(1), +l.y.toFixed(1), +l.z.toFixed(1), KIND.bubble);
    const ent = live() ? def().target?.(g, l.x - l.dx * 0.8, l.y + 0.4, l.z - l.dz * 0.8, l.dx, -0.3, l.dz, 2.2) : null;
    if (ent) def().splash?.(g, q, null, { x: l.x, y: l.y, z: l.z, ent: ent.ent });
    for (const o of seats()) {
      const u = o.body.x - l.x, w = o.body.z - l.z, d = hypot(u, w);
      if (o === q || !awake(o) || o.st.holder !== NOBODY || playing(o) !== playing(q) || d > l.gun.burst || abs(o.body.y + 0.8 - l.y) > 2.4) continue;
      soak(q, o, l.gun, d > 0.2 ? u / d : l.dx, d > 0.2 ? w / d : l.dz, d < 0.9 ? 2 : 1);
    }
  }
  /** While people gather, whoever is away from the green plays on the island as always: shooting range, builders stay dry. */
  const strolling = (q) => s.fest?.phase === 'gather' && hypot(q.body.x + 2, q.body.z - 14.5) > 34;
  function weapon(q, dt) {
    const { st, clock: c, body: p } = q, gun = SPLASHERS[st.gun], tank = gun.tank + (q.tank ?? 0);
    c.cool = max(0, c.cool - dt);
    c.idle += dt;
    if (p.fire && canAct(q)) {
      if (c.cool <= 0 && st.tank > 0) {
        if (c.fluff > 0) c.fluff = 0; // the first shot ends the protection
        c.cool = onDragon(p) ? BREATH.every : gun.every;
        c.idle = 0;
        st.tank--;
        if (hooks.freeShot && (!playing(q) || strolling(q))) hooks.freeShot(q, dir(p));
        else shoot(q);
      }
      if (st.tank > 0) c.idle = 0;
    }
    if (q.dry) return; // set by an event: these shots do not come back
    if (p.wet) st.tank = tank;
    else if (c.idle > RULES.refillAfter && st.tank < tank) {
      c.refill += dt * RULES.refillRate;
      while (c.refill >= 1 && st.tank < tank) {
        st.tank++;
        c.refill--;
      }
    }
  }

  /* ----------------------------------------------------------------- hands */

  function carry(q, what) {
    const k = CARRY.indexOf(what || '');
    if (k < 0 || (k && (q.st.carry || q.st.form !== 'traveller' || q.st.holder !== NOBODY))) return false;
    if (k) fx('grab', q.i, k);
    q.st.carry = k;
    return true;
  }
  /** Lose what is in the hands. A carried duck falls down where it is. */
  function drop(q) {
    const k = q.st.carry;
    if (!k) return;
    if (CARRY[k] === 'duck') {
      const v = seats().find((o) => o.st.holder === q.i);
      if (v) release(v);
    }
    q.st.carry = 0;
    q.stats.dropped++;
    fx('drop', q.i, k);
    if (s.ev && playing(q)) def().dropped?.(g, q, CARRY[k]);
  }
  function release(q) {
    if (q.st.holder === NOBODY) return;
    const h = at(q.st.holder);
    if (h && CARRY[h.st.carry] === 'duck') h.st.carry = 0;
    q.st.holder = NOBODY;
  }
  function toss(q) {
    const v = seats().find((o) => o.st.holder === q.i);
    q.st.carry = 0;
    if (!v) return;
    v.st.holder = NOBODY;
    const b = q.body;
    Object.assign(v.body, { x: b.x, y: b.y + HANDS, z: b.z, grounded: false });
    const [dx, , dz] = dir({ aim: b.aim, pitch: 0 });
    push(v, dx * RULES.tossForward, RULES.tossUp, dz * RULES.tossForward, q.i);
    v.clock.duck = max(v.clock.duck, 1.4);
    v.air = { by: q.i, x: b.x, z: b.z, t: 0 };
    q.stats.tosses++;
    fx('toss', q.i, v.i);
  }
  function pressGrab(q) {
    if (!awake(q) || q.st.lock & LOCK.grab || q.st.form !== 'traveller' || q.st.holder !== NOBODY) return;
    if (CARRY[q.st.carry] === 'duck') return toss(q);
    if (live() && playing(q) && def().grab?.(g, q)) return;
    if (q.st.carry) return drop(q);
    const reach = RULES.grabReach + (q.arms ?? 0);
    const v = near(q.body.x, q.body.z, reach, seats()).find((o) => o !== q && o.st.form === 'duck' && o.st.holder === NOBODY && !o.air && abs(o.body.y - q.body.y) < 1.8 && (!s.ev || playing(o) === playing(q)));
    // Locals are merciful: nobody flies twice within six seconds.
    if (!v || (q.local >= 0 && v.local < 0 && s.now - (v.freed ?? -1e9) < 6000) || !carry(q, 'duck')) return;
    v.st.holder = q.i;
    q.clock.hold = RULES.holdTime;
    v.clock.duck = max(v.clock.duck, 0.9);
  }
  function pressPrank(q) {
    // Not canAct(): in Hot Duck the pistol is locked, the pocket is not.
    if (!awake(q) || !q.st.prank || q.st.carry || q.st.form !== 'traveller' || q.st.holder !== NOBODY || q.st.out) return;
    const id = PRANKS[q.st.prank]?.id;
    if (!PRANK[id]?.use(g, q)) return;
    fx('prank', q.i, q.st.prank, +q.body.aim.toFixed(2));
    q.st.prank = 0;
  }
  function pods(dt) {
    for (const e of s.ev?.ents ?? []) {
      if (e.kind !== KIND.pod) continue;
      if (e.state) {
        e.t -= dt;
        e.value = clamp(255 * (1 - e.t / RULES.podBack), 0, 255);
        if (e.t <= 0) e.state = 0;
        continue;
      }
      const q = near(e.x, e.z, RULES.podReach, g.people).find((o) => !o.st.prank && o.st.form === 'traveller' && abs(o.body.y - e.y) < 2.5);
      if (!q) continue;
      e.state = 1;
      e.t = e.back ?? RULES.podBack;
      q.st.prank = draw(q);
      fx('pop', +e.x.toFixed(1), +e.y.toFixed(1), +e.z.toFixed(1), KIND.pod);
    }
  }
  /** Helpful things for the last, useful things for the first. */
  function draw(q) {
    const order = [...g.people].sort((a, b) => b.st.score - a.st.score), third = min(2, Math.floor((order.indexOf(q) / max(1, order.length)) * 3));
    const allowed = def().pranks ?? null;
    const rows = PRANKS.map((k, i) => [i, k && PRANK[k.id] && (!allowed || allowed.includes(k.id)) ? k.odds[third] : 0]).filter((r) => r[1]);
    return rows.length ? rnd.weighted(rows) : 0;
  }

  /* ----------------------------------------------------------------- clocks */

  function settle(q, dt) {
    const { st, clock: c, body: p } = q;
    if (c.dry > 0 && s.fest?.twist !== 'rain' && (c.dry -= dt) <= 0 && st.drops > 0) {
      st.drops--;
      c.dry = st.drops ? (q.dries ?? RULES.dropDries) : 0;
    }
    if (c.duck > 0 && !q.air && (c.duck -= dt) <= 0) fluff(q);
    if (c.fluff > 0 || (st.safe && st.form === 'traveller')) {
      c.fluff -= dt;
      if (c.fluff <= 0) st.safe = !!q.shield;
    }
    if (c.push > 0 && (c.push -= dt) <= 0) st.push = null;
    if (st.scale === 2 && (c.big -= dt) <= 0) (st.scale = 0), delete q.pace.big;
    if (CARRY[st.carry] === 'duck' && (c.hold -= dt) <= 0) toss(q);
    if (st.holder !== NOBODY) {
      const h = at(st.holder);
      if (!h || CARRY[h.st.carry] !== 'duck') st.holder = NOBODY;
      else Object.assign(p, { x: h.body.x, y: h.body.y + HANDS, z: h.body.z, yaw: h.body.yaw, vx: h.body.vx ?? 0, vz: h.body.vz ?? 0, grounded: false });
    }
    if (q.air) {
      q.air.t += dt;
      if ((p.grounded && q.air.t > 0.25) || q.air.t > 3) {
        const far = Math.round(hypot(p.x - q.air.x, p.z - q.air.z)), by = q.air.by;
        q.stats.air += far;
        q.air = null;
        if (st.form === 'duck') fx('plop', q.i, +p.x.toFixed(1), +p.z.toFixed(1));
        if (s.ev && playing(q)) def().landed?.(g, q, p.x, p.z, by);
      }
    }
    if (p.wet) q.stats.swim += dt;
    const twist = TWISTS[s.fest?.twist];
    let pace = 1;
    for (const k in q.pace) pace *= q.pace[k];
    st.pace = pace * (st.form === 'traveller' && p.vehicle < 0 ? (twist?.pace ?? 1) : 1);
    st.lock = 0;
    for (const k in q.locks) st.lock |= q.locks[k];
    if (st.scale !== 2) st.scale = twist?.scale ?? 0;
  }

  /* ------------------------------------------------------------- the tool box */

  const near = (x, z, r, list = g.people) =>
    list.map((q) => [hypot(q.body.x - x, q.body.z - z), q]).filter((v) => v[0] < r).sort((a, b) => a[0] - b[0]).map((v) => v[1]);
  function mindOf(i) {
    let m = minds.get(i);
    if (!m) minds.set(i, (m = createMind(at(i), g, s)));
    return m;
  }

  /** @type {import('../core/types.js').G} */
  const g = {
    get doc() { return s.ev.doc; },
    get e() { return s.ev.e; },
    get now() { return s.now; },
    get time() { return (s.now - s.ev.doc.t0) / 1000; },
    get left() { return max(0, s.ev.doc.t1 - s.now) / 1000; },
    get golden() { return !!s.ev?.doc.golden && s.now >= s.ev.doc.golden; },
    get rnd() { return rnd; },
    get nums() { return s.ev.nums; },
    get all() { return s.ev ? seats().filter((q) => playing(q)) : seats(); },
    get people() { return g.all.filter((q) => !q.st.out && awake(q)); },
    get field() { return land(); },
    get twist() { return s.fest?.twist ?? null; },
    get mood() { return s.mood ?? 'cheerful'; },
    /** 0 sleepy, 1 cheerful, 2 feisty, also in between: the Locals follow the best person in half steps. */
    get skill() { return s.day?.skill ?? { sleepy: 0, cheerful: 1, feisty: 2 }[g.mood] ?? 1; },
    /** Small JSON that survives from event to event of a day, for the acts. */
    get notes() { return ((s.day ??= {}).notes ??= {}); },
    /** Somebody floats in a bubble for a while, until it bursts or a shot frees them. */
    trap: (i, seconds, by) => PRANK.bubble.trap(g, at(i), seconds, by),
    get mode() { return s.fest?.mode ?? 'island'; },
    get humans() { return g.all.filter((q) => q.local < 0).length; },
    past: (i, ms) => past(at(i), ms),
    seat: at,
    ground: (x, z, y = 60) => footing(land(), x, z, y),
    near, fx,
    clear,
    place: (i, x, z, yaw, y) => warp(at(i), x, z, yaw, y),
    push: (i, x, y, z, by) => push(at(i), x, y, z, by),
    splash: (i, by, drops) => splash(at(i), by, drops),
    duck: (i, by, seconds) => duck(at(i), by, seconds),
    fluff: (i, quiet) => fluff(at(i), quiet),
    toss: (i) => toss(at(i)),
    pace(i, k = 1, why = 'event') { if (k === 1) delete at(i).pace[why]; else at(i).pace[why] = k; },
    lock(i, bits = 0, why = 'event') { if (!bits) delete at(i).locks[why]; else at(i).locks[why] = bits; },
    form(i, form, patch) { Object.assign(at(i).st, { form }, patch); },
    score(i, points, why = '') {
      const q = at(i), n = Math.round(points * (g.golden ? 2 : 1));
      if (!q || !n) return;
      q.st.score = max(0, q.st.score + n);
      fx('score', i, n, why);
    },
    out(i) { const q = at(i); drop(q); release(q); if (q.auto >= 0 && q.here) wake(q); q.st.out = true; },
    spawn(kind, row = {}) {
      const used = new Set(s.ev.ents.map((e) => e.id));
      let id = 0;
      while (used.has(id)) id++;
      const e = { id, kind: KIND[kind], x: 0, y: 0, z: 0, yaw: 0, state: 0, value: 0, owner: NOBODY, ...row };
      if (id < LIMIT.ents) s.ev.ents.push(e);
      else console.warn('[mosslight] too many things: ' + kind);
      return e;
    },
    remove(e, pop) {
      const k = s.ev.ents.indexOf(e);
      if (k < 0) return;
      s.ev.ents.splice(k, 1);
      if (pop) fx('pop', +e.x.toFixed(1), +e.y.toFixed(1), +e.z.toFixed(1), e.kind);
    },
    ents: (kind) => s.ev.ents.filter((e) => e.kind === KIND[kind]),
    ent: (id) => s.ev.ents.find((e) => e.id === id),
    pods(spots) { for (const [x, z, y] of spots) g.spawn('pod', { x, z, y: (y ?? footing(land(), x, z, 60)) + 0.9 }); },
    carry: (i, what) => (what ? carry(at(i), what) : ((at(i).st.carry = 0), true)),
    drop: (i) => drop(at(i)),
    mayor: (line, who = NOBODY) => fx('mayor', line, who),
    endIn(ms) { const t = Math.round(s.now + ms); if (t < s.ev.doc.t1) { s.ev.doc.t1 = t; g.touch(); } },
    touch() { s.ev.rev++; },
    mind: (i) => mindOf(i),
  };

  /* --------------------------------------------------------- life of an event */

  /**
   * @param {{who:number[], t0:number, ms?:number, seed?:number, teams?:Record<number, number>, e?:any}} o
   *   e: what the director already knows about it, for example who starts with the crown. setup() finds it in g.e
   */
  function open(id, o) {
    const table = EVENTS[id], ms = o.ms ?? table.ms, seed = o.seed ?? hash(id, s.now);
    rnd = createRng(seed);
    lobs.length = 0;
    s.ev = { doc: { id, seed, t0: o.t0, t1: o.t0 + ms, golden: table.golden ? o.t0 + ms - min(ms / 4, 20000) : 0, who: o.who, ...(o.teams ? { teams: o.teams } : {}) }, e: { ...o.e }, ents: [], nums: [], rev: 1, going: false, decks: null };
    for (const q of g.all) tidy(q, o.teams?.[q.i] ?? 0);
    hooks.defs[id].setup(g);
    s.ev.decks = hooks.defs[id].decks?.(s.ev.doc, s.now) ?? null;
    // What the document looks like when only the seed is known. The save holds the difference.
    s.ev.born = Object.fromEntries(Object.entries(s.ev.doc).map(([k, v]) => [k, JSON.stringify(v)]));
    return s.ev;
  }
  /** Back to a plain traveller, before and after every event. */
  function tidy(q, team = 0) {
    release(q);
    const { st } = q;
    Object.assign(st, { form: 'traveller', scale: 0, drops: 0, out: false, safe: false, role: 0, team, prank: 0, carry: 0, holder: NOBODY, score: 0, push: null });
    q.pace = {};
    q.locks = {};
    q.air = null;
    for (const k of EXTRAS) delete q[k];
    q.shield = q.dry = false;
    q.inputAt = s.now;
    Object.assign(q.clock, { cool: 0, duck: 0, fluff: 0, hold: 0, dry: 0, push: 0, big: 0 });
    st.tank = SPLASHERS[st.gun].tank + (q.tank ?? 0);
    if ((q.body.vehicle >= 0 || onDragon(q.body)) && EVENTS[s.ev?.doc.id]?.type !== 'inter') put(q.body, q.body.x, q.body.y, q.body.z, q.body.yaw);
  }
  /** @returns {import('../core/types.js').EventResult} */
  function close() {
    let result;
    try {
      result = def().result(g);
    } catch (e) {
      if (hooks.strict) throw e;
      console.error(e);
      result = { rows: g.all.map((q) => ({ i: q.i, points: q.st.score })).sort((a, b) => b.points - a.points) };
    }
    result.side = Object.fromEntries(g.all.map((q) => [q.i, q.st.team]));
    for (const q of g.all) {
      if (q.here) wake(q);
      delete q.auto;
      tidy(q);
    }
    lobs.length = 0;
    s.ev = null;
    return result;
  }

  /* ------------------------------------------- the same event on another host */

  const tenth = (v) => Math.round(v * 10) / 10;
  const PLAIN = new Set(['id', 'kind', 'x', 'y', 'z', 'yaw', 'state', 'value', 'owner']);
  /**
   * The running event as small JSON. `text` is a snapshot of this moment: bodies, status, things and counters in one packed string.
   * With it go only the facts a snapshot cannot hold: timers, named paces and locks, extra fields of things, changes of the document.
   */
  function keep(text) {
    if (!s.ev) return null;
    const { doc, ents, born } = s.ev, d = def(), more = {}, rest = {}, mine = [];
    for (const k in doc) if (born[k] !== JSON.stringify(doc[k])) more[k] = doc[k];
    for (const e of ents) for (const k in e) if (!PLAIN.has(k) && e[k] !== undefined) (rest[e.id] ??= {})[k] = typeof e[k] === 'number' ? Math.round(e[k] * 100) / 100 : e[k];
    for (const q of g.all) {
      const { clock: c } = q, row = { d: tenth(c.duck), f: tenth(c.fluff), b: tenth(c.big), h: tenth(c.hold), p: q.pace, l: q.locks, a: q.auto };
      for (const k of EXTRAS) if (q[k]) row[k] = q[k];
      for (const k in row) if (!row[k] && row[k] !== 0) delete row[k];
        else if (row[k] === 0 && k !== 'a') delete row[k];
        else if (typeof row[k] === 'object' && !Object.keys(row[k]).length) delete row[k];
      if (Object.keys(row).length) mine.push([q.i, row]);
    }
    return { id: doc.id, seed: doc.seed, t0: Math.round(doc.t0), t1: Math.round(doc.t1), who: doc.who, teams: doc.teams, s: text, d: more, z: rest, q: mine, x: d.keep ? d.keep(g) : s.ev.e };
  }
  /** Bodies and status of everybody from a snapshot. Used after a change of host on the island and in events. */
  function adopt(text) {
    const d = typeof text === 'string' ? decode(Snapshot, text) : null;
    if (!d) return null;
    for (const { i, m, s: st } of d.seats) {
      const q = at(i);
      if (!q) continue;
      embody(q.body, m);
      q.body.flightHeight = m.y;
      q.body.fire = false;
      if (st.warp && st.warp.n === m.ack) st.warp = null;
      q.warps = st.warp?.n ?? (q.warps || m.ack);
      Object.assign(q.st, st, { push: null, warp: led(q) ? null : (st.warp ?? null) });
      if (st.drops) q.clock.dry = RULES.dropDries;
    }
    return d;
  }
  /** Continue what keep() wrote: setup() with the same seed, then everything that happened since. */
  function resume(k, text = k.s) {
    const { d: more, z: rest, q: mine, x } = k;
    open(k.id, { who: k.who, t0: k.t0, ms: k.t1 - k.t0, seed: k.seed, teams: k.teams ?? undefined });
    Object.assign(s.ev.doc, more);
    const d = adopt(text);
    if (d) {
      s.ev.ents = d.ents.map((e) => ({ ...e, ...rest?.[e.id] }));
      s.ev.nums = d.nums;
    }
    for (const q of g.all) {
      const row = mine?.find((r) => r[0] === q.i)?.[1] ?? {}, { st, clock: c } = q;
      Object.assign(c, { duck: row.d ?? (st.form === 'duck' ? 2 : 0), fluff: row.f ?? 0, big: row.b ?? (st.scale === 2 ? 3 : 0), hold: row.h ?? 1 });
      Object.assign(q.pace, row.p);
      Object.assign(q.locks, row.l);
      if (row.a >= 0) Object.assign(q, { auto: row.a, autoAt: s.now, sure: false });
      for (const key of EXTRAS) if (row[key]) q[key] = row[key];
    }
    s.ev.going = s.now >= s.ev.doc.t0;
    rnd = createRng(hash(k.seed, s.now));
    const def_ = def();
    if (def_.back) def_.back(g, x);
    else Object.assign(s.ev.e, x);
    s.ev.decks = def_.decks?.(s.ev.doc, s.now) ?? null;
    out.length = 0;
    return s.ev;
  }

  /** Once per second: who is always with whom, who is always somewhere else. For the titles. */
  function company() {
    const list = g.people;
    if (list.length < 3) return;
    const x = list.reduce((n, q) => n + q.body.x, 0) / list.length, z = list.reduce((n, q) => n + q.body.z, 0) / list.length;
    for (const q of list) {
      if (q.local >= 0 || q.st.holder !== NOBODY) continue;
      const near = list.filter((o) => o !== q && hypot(o.body.x - q.body.x, o.body.z - q.body.z) < 5).sort((a, b) => hypot(a.body.x - q.body.x, a.body.z - q.body.z) - hypot(b.body.x - q.body.x, b.body.z - q.body.z))[0];
      if (near) {
        const beside = (q.beside ??= {});
        beside[near.id] = (beside[near.id] ?? 0) + 1;
        q.stats.close = max(q.stats.close, beside[near.id]);
      }
      q.away = [(q.away?.[0] ?? 0) + hypot(q.body.x - x, q.body.z - z), (q.away?.[1] ?? 0) + 1];
      q.stats.far = q.away[0] / q.away[1];
    }
  }

  function step(dt) {
    const list = seats();
    for (const q of list) {
      if (s.ev && live()) watch(q);
      if (!led(q)) continue;
      stepLocal(q, dt);
      remember(q, s.now);
    }
    history.record(s.now, list.map((q) => [q.i, { x: q.body.x, y: q.body.y, z: q.body.z }]));
    for (const q of list) {
      if (!led(q) && q.m) {
        // Counted presses. Several lost frames still give one press, not none.
        if (q.m.grab !== q.seen.grab) (q.seen.grab = q.m.grab), pressGrab(q);
        if (q.m.prank !== q.seen.prank) (q.seen.prank = q.m.prank), pressPrank(q);
      }
      settle(q, dt);
    }
    if (s.ev) {
      const d = def();
      if (d.decks) s.ev.decks = d.decks(s.ev.doc, s.now);
      if (live()) {
        if (!s.ev.going) {
          s.ev.going = true;
          for (const q of g.all) q.inputAt = s.now;
          d.start?.(g);
        }
        for (const q of g.people) weapon(q, dt);
        while (lobs.length && lobs[0].at <= s.now) burst(lobs.shift());
        pods(dt);
        pranksStep(g, dt);
        d.step(g, dt);
        if ((slow += dt) >= 1) (slow -= 1), EVENTS[s.ev.doc.id].type !== 'inter' && company();
      }
      // People who are not in the event still have their water.
      for (const q of list) if (!playing(q)) weapon(q, dt);
    } else for (const q of list) weapon(q, dt);
  }

  return {
    g, step, accept, open, close, tidy, warp, push, splash, duck, fluff, live, playing, land, seats, at, fx, def, keep, adopt, resume, lend, wake,
    /** Effects since the last call, to be sent and shown. */
    flush: () => out.splice(0),
    get waiting() { return out.length; },
    /** The snapshot with all shoves is on its way. */
    sent() { for (const q of seats()) q.sent = true; },
    forget(i) { minds.delete(i); },
    KINDS,
  };
}
