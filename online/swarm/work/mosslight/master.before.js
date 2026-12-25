// The rulebook and the tool box of every event. Runs only on the host. No DOM, no three.js, no Math.random.
//
// People send where they are and which buttons they hold. Everything that happens BETWEEN players is decided here:
// shots, drops, ducks, tosses, shoves, carried things, pods, points. Locals use the same bodies, tanks and clocks.
import { createRng, hash } from '../../../../shared/rng.js';
import { createHistory } from '../../../../shared/interp.js';
import { RULES, SPLASHERS, BREATH, PRANKS, EVENTS, STATS, TWISTS, SCALES } from '../core/content.js';
import { KIND, KINDS, CARRY, NOBODY, LOCK, LIMIT, NET, unstamp } from '../core/protocol.js';
import { newBody, stepBody, stepCar, stepDragon, modsOf, shove, put, mountUp } from '../core/body.js';
import { footing, blocked, clamp, surface } from '../rules/island.js';
import { onDragon } from '../rules/dragon-lands.js';
import { createField } from '../core/field.js';
import { createMind } from './mind.js';
import { clear as ray } from '../core/ray.js';
import { PRANK, pranksStep } from './pranks.js';

const { sin, cos, hypot, max, min, abs, PI } = Math;
const HANDS = 1.55; // height of a carried duck above the feet

export const newStatus = () => ({ form: 'traveller', scale: 0, drops: 0, out: false, safe: false, crown: false, team: 0, role: 0, pace: 1, lock: 0, gun: 0, tank: RULES.tank, prank: 0, carry: 0, holder: NOBODY, score: 0, push: null, warp: null });

/** @returns {import('../core/types.js').SeatState} */
export function newSeat(i, id, name, local = -1) {
  return {
    i, id, name, local, here: true, look: '0000000', glow: 0, team: 0,
    body: newBody(i), st: newStatus(), m: null,
    clock: { cool: 0, idle: 9, duck: 0, fluff: 0, hold: 0, dry: 0, refill: 0, push: 0 },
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
  const canAct = (q) => q.here && !(q.st.lock & LOCK.fire) && q.st.holder === NOBODY && (q.st.form === 'traveller' || q.st.form === 'dog') && !q.st.out;

  /* ---------------------------------------------------------------- bodies */

  function warp(q, x, z, yaw = q.body.yaw, y) {
    const h = y ?? footing(land(), x, z, 60);
    put(q.body, x, h, z, yaw);
    if (s.ev && playing(q)) mountUp(q.body, s.ev.doc.ride, s.ev.doc.mounts?.[q.i] ?? 0);
    q.warps = ((q.warps ?? 0) + 1) & 7 || 1;
    q.st.warp = q.local < 0 ? { n: q.warps, x, y: h, z, yaw } : null;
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
    if (q.local >= 0) shove(q.body, { x, y, z });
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
    if (st.warp) {
      if (m.ack !== st.warp.n) return;
      st.warp = null;
      q.free = 0;
    }
    const when = unstamp(m.t, s.now);
    if (playing(q) && q.m && st.holder === NOBODY && !flying(q)) {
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
    Object.assign(p, { x: m.x, y: m.y, z: m.z, yaw: m.yaw, aim: m.aim, pitch: m.pitch, vx: m.vx, vy: m.vy, vz: m.vz, grounded: m.grounded, boost: m.boost ? 1 : 0, armed: m.armed, cast: m.cast, fire: m.fire, emote: m.emote });
    p.flying = m.mode === 'fly' || m.mode === 'dragon';
    p.glide = m.mode === 'glide';
    p.wet = m.mode === 'swim';
    p.dragon = m.mode === 'dragon' ? (m.dragon ?? 0) : -1;
    p.vehicle = (m.mode === 'car' || m.mode === 'rider') && m.car ? m.car.id : -1;
    p.rider = m.mode === 'rider';
    if (m.car) Object.assign(p, { speed: hypot(m.vx, m.vz) * (cos(m.car.slip) * -m.vz + sin(m.car.slip) * m.vx < 0 ? -1 : 1), steer: m.car.steer, slip: m.car.slip, brake: m.car.brake });
    p.walk += min(0.2, 1 / NET.inputHz) * hypot(m.vx, m.vz);
    remember(q, when);
    if (q.seen.grab < 0) {
      q.seen.grab = m.grab;
      q.seen.prank = m.prank;
    }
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
    st.drops += drops;
    q.clock.dry = q.dries ?? RULES.dropDries;
    fx('hit', by, q.i, st.drops);
    if (st.drops < (q.coat ?? RULES.drops)) return false;
    duck(q, by);
    return true;
  }
  function duck(q, by = NOBODY, seconds = RULES.duckTime) {
    const { st } = q, from = at(by);
    if (st.form === 'heckler' || st.form === 'watch') return;
    release(q);
    drop(q);
    Object.assign(st, { form: 'duck', drops: 0, safe: true, prank: st.prank });
    q.clock.duck = seconds;
    q.locks.duck = LOCK.fire | LOCK.grab | LOCK.fly;
    q.pace.duck = RULES.duckPace;
    q.stats.ducked++;
    if (from && from !== q) from.stats.ducks++;
    fx('duck', by, q.i);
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
    const then = q.local < 0 && q.when ? history.at(clamp(q.when - NET.viewDelay, s.now - 450, s.now)) : null;
    const wide = breath ? BREATH.radius : (TWISTS[s.fest?.twist]?.radius ?? RULES.bodyRadius), cone = gun.cone ? cos((gun.cone * PI) / 360) : 0;
    let best = null, d = gun.reach;
    const hits = [];
    for (const o of seats()) {
      if (o === q || !o.here || o.st.holder !== NOBODY || o.st.form === 'watch' || (s.ev && playing(q) !== playing(o))) continue;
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
    if (!cone) {
      const free = clear(x, y, z, dx, dy, dz, d);
      if (free < d - 0.3) best = null;
      else if (best) hits.push(best);
      if (ent && free >= ent.d - 0.6) def().splash?.(g, q, null, { x: x + dx * ent.d, y: y + dy * ent.d, z: z + dz * ent.d, ent: ent.ent });
    } else if (ent) def().splash?.(g, q, null, { x: x + dx * ent.d, y: y + dy * ent.d, z: z + dz * ent.d, ent: ent.ent });
    for (const o of hits) {
      const b = o.body, hit = { x: b.x, y: b.y + 1.1, z: b.z, ent: null };
      if (s.ev && playing(q) && def().splash?.(g, q, o, hit)) continue;
      const friend = q.st.team && q.st.team === o.st.team, len = hypot(dx, dz) || 1;
      push(o, (dx / len) * gun.push * (friend ? 0.5 : 1), gun.push > 6 ? 3.2 : 0, (dz / len) * gun.push * (friend ? 0.5 : 1), q.i);
      if (friend) {
        q.stats.friendly++;
        fx('hit', q.i, o.i, 0);
      } else if (!s.ev || s.ev.doc.id !== 'cloudking') splash(o, q.i, gun.drops);
    }
  }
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
        if (!playing(q) && hooks.freeShot) hooks.freeShot(q, dir(p));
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
    if (!q.here || q.st.lock & LOCK.grab || q.st.form !== 'traveller' || q.st.holder !== NOBODY) return;
    if (CARRY[q.st.carry] === 'duck') return toss(q);
    if (live() && playing(q) && def().grab?.(g, q)) return;
    if (q.st.carry) return drop(q);
    const reach = RULES.grabReach + (q.arms ?? 0);
    const v = near(q.body.x, q.body.z, reach, seats()).find((o) => o !== q && o.st.form === 'duck' && o.st.holder === NOBODY && !o.air && abs(o.body.y - q.body.y) < 1.8 && (!s.ev || playing(o) === playing(q)));
    if (!v || !carry(q, 'duck')) return;
    v.st.holder = q.i;
    q.clock.hold = RULES.holdTime;
    v.clock.duck = max(v.clock.duck, 0.9);
  }
  function pressPrank(q) {
    if (!canAct(q) || !q.st.prank || q.st.carry) return;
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
        fx('plop', q.i, +p.x.toFixed(1), +p.z.toFixed(1));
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
    get people() { return g.all.filter((q) => !q.st.out && q.here); },
    get field() { return land(); },
    get twist() { return s.fest?.twist ?? null; },
    get mood() { return s.mood ?? 'cheerful'; },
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
    out(i) { const q = at(i); drop(q); release(q); q.st.out = true; },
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

  /** @param {{who:number[], t0:number, ms?:number, seed?:number, teams?:Record<number, number>}} o */
  function open(id, o) {
    const table = EVENTS[id], ms = o.ms ?? table.ms, seed = o.seed ?? hash(id, s.now);
    rnd = createRng(seed);
    s.ev = { doc: { id, seed, t0: o.t0, t1: o.t0 + ms, golden: table.golden ? o.t0 + ms - min(ms / 4, 20000) : 0, who: o.who, ...(o.teams ? { teams: o.teams } : {}) }, e: {}, ents: [], nums: [], rev: 1, going: false, decks: null };
    for (const q of g.all) tidy(q, o.teams?.[q.i] ?? 0);
    hooks.defs[id].setup(g);
    s.ev.decks = hooks.defs[id].decks?.(s.ev.doc, s.now) ?? null;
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
    q.shield = q.dry = false;
    Object.assign(q.clock, { cool: 0, duck: 0, fluff: 0, hold: 0, dry: 0, push: 0 });
    st.tank = SPLASHERS[st.gun].tank + (q.tank ?? 0);
    if (q.body.vehicle >= 0 || onDragon(q.body)) put(q.body, q.body.x, q.body.y, q.body.z, q.body.yaw);
  }
  /** @returns {import('../core/types.js').EventResult} */
  function close() {
    const result = def().result(g);
    for (const q of g.all) tidy(q);
    s.ev = null;
    return result;
  }

  function step(dt) {
    const list = seats();
    for (const q of list)
      if (q.local >= 0) {
        stepLocal(q, dt);
        remember(q, s.now);
      }
    history.record(s.now, list.map((q) => [q.i, { x: q.body.x, y: q.body.y, z: q.body.z }]));
    for (const q of list) {
      if (q.local < 0 && q.m) {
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
          d.start?.(g);
        }
        for (const q of g.people) weapon(q, dt);
        pods(dt);
        pranksStep(g, dt);
        d.step(g, dt);
      }
      // People who are not in the event still have their water.
      for (const q of list) if (!playing(q)) weapon(q, dt);
    } else for (const q of list) weapon(q, dt);
  }

  return {
    g, step, accept, open, close, tidy, warp, push, splash, duck, fluff, live, playing, land, seats, at, fx, def,
    /** Effects since the last call, to be sent and shown. */
    flush: () => out.splice(0),
    /** The snapshot with all shoves is on its way. */
    sent() { for (const q of seats()) q.sent = true; },
    forget(i) { minds.delete(i); },
    KINDS,
  };
}
