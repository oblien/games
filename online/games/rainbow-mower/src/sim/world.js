// The match on the host: driving, cutting, packs, stalls, rams, loops. Everything a mode adds comes in through hooks.
// Pure data plus functions: no DOM, no three.js, no Math.random (use w.rng), no Date (use w.t).
import { SLOTS, DRIVE, SAW, BOOST, TURF, LOOP, PACK, RAM, COMBO, ZOOM, PICK_AT, PICK_TIME, RUMBLE } from '../tune.js';
import { MOWERS, PICKS, ITEMS, BOTS, LAWN, BALE_GOLD, BALE_GRASS } from '../content.js';
import { F } from '../protocol.js';
import { createRng } from '../../../../shared/rng.js';
import { buildArena, homesFor, collide, distAt, onRug, setProp, WHAT, surfaceAt } from './arenas.js';
import { Lawn, paintHomes, encodeCells, WILD, GOLDEN } from './lawn.js';
import { driveStep, traits, topSpeed, sawAt, pushOut, wrap, groundOf, startDash, hopHeight, sawFlight, wet } from './drive.js';
import { think } from './bots.js';

/**
 * A mode (src/sim/rules/*.js) or a system it uses (goose, items, gold, arena events). All hooks are optional.
 * @typedef {object} Hooks
 * @property {string} id
 * @property {Hooks[]} [systems]          run after the mode itself, in this order (modes only)
 * @property {(w:World)=>void} [setup]    once. Arena, lawn and mowers exist
 * @property {(w:World, dt:number)=>void} [step]   after everybody moved, cut, rammed and sold. Not before MOW! and not when over
 * @property {(w:World, m:Mower, i:number)=>number} [cut]  modes only: the saw of m is on cell i. 0 nothing, 1 it fell, 2 hit but it stands. Default: cutTurf
 * @property {(at:Predict, i:number)=>number} [predict]  modes only, on EVERY page: what the saw of a drawn mower does to cell i right now.
 *   0 nothing, 1 it falls, 2 hit but it stands. May write at.lawn.hp and at.lawn.hit. Default: predictTurf. The host still decides
 * @property {(w:World, m:Mower)=>void} [sold]     a visit at the stall ended
 * @property {(w:World, by:Mower, to:Mower, how:number)=>boolean|void} [touch]  two mowers met (every step). true: handled, no ram
 * @property {(w:World, by:Mower, to:Mower, how:number, lost:number)=>void} [ram]
 * @property {(w:World, m:Mower)=>boolean} [boost]  true: BOOST is handled or refused (rope swap, gnome carrier)
 * @property {(w:World, m:Mower, item:number)=>boolean} [use]  item index + 1. true: used up
 * @property {(w:World, m:Mower, name:string, data:any)=>any} [action]  requests of a mode: draft, buy. undefined: not mine. throw Error(text) to refuse
 * @property {(w:World, m:Mower, dt:number)=>{x:number,z:number}|null} [think]  goals of the mode for bots, null: normal behaviour
 * @property {(w:World)=>object|null} [over]  modes only: null while running, then { winners, team, title, subtitle }.
 *   With `next: true` the match is not finished: nobody moves any more and next() decides when the following round starts
 * @property {(w:World, dt:number)=>object|null} [next]  modes only: null: wait (draft). An object: open a new world of this mode, it arrives as w.carry
 * @property {(seen:{fell:number, tough:number, own:number, seen:number})=>number} [ground]  modes only, on EVERY page: speed factor from what is under the saw
 * @property {(w:World)=>object|null} [shared]  modes only: shared().mode
 * @property {(w:World)=>any} [save]  small JSON for checkpoints
 * @property {(w:World, data:any)=>void} [load]
 *
 * @typedef {{lawn:Lawn, value:number, t:number, mode:object|null, m:object, mowers:object[]}} Predict  value: lawn value a cut cell gets (MOWN in the garden), mode: shared().mode, m: MowerView, mowers: Frame.mowers
 *
 * @typedef {object} World
 * @property {number} id @property {string} mode @property {Hooks} rules @property {object} opts lobby options
 * @property {number} seed @property {import('../../../../shared/rng.js').Rng} rng
 * @property {number} t seconds since MOW!, negative during the countdown @property {number} len @property {object|null} over
 * @property {import('./arenas.js').Arena} arena @property {Lawn} lawn @property {{x,z,yaw,value,slot}[]} homes
 * @property {(Mower|null)[]} mowers index = slot @property {Mover[]} movers @property {object[]} loose @property {number[]} bubbles
 * @property {object|null} gold @property {boolean} few 2 or 3 mowers @property {boolean} rush @property {boolean} frozen nobody moves
 * @property {number} pause seconds of 3, 2, 1 in the middle of a match (new host, host came back): everything stands still
 * @property {any} carry what the last round of this match left behind, null in the first @property {object} m free for the mode @property {object[]} out events since the last frame @property {number} n last frame number
 *
 * @typedef {{id:number, kind:string, x:number, y:number, z:number, yaw:number, state:number, by:number}} Mover  by: slot or -1. Add your own fields
 * @typedef {ReturnType<typeof addMower>} Mower
 */

/** Start area of everything before MOW! */
export const COUNTDOWN = 3.5;

export function createWorld({ id, mode, rules, arena, size, seed, slots, opts = {}, len = RUMBLE.length, t = -COUNTDOWN, carry = null }) {
  const a = buildArena(arena, size);
  const w = {
    id, mode, rules, opts, seed, rng: createRng(seed), t, len, over: null, arena: a, lawn: new Lawn(a), homes: [], mowers: Array(SLOTS).fill(null),
    movers: [], loose: [], bubbles: a.spots.map(() => 0), gold: null, few: false, rush: false, frozen: false, pause: 0, carry, m: {}, out: [], n: 0, nextId: 0, moverId: 0, honks: [],
  };
  w.t0 = Math.round(-t * 1000); // host ms of MOW!, set again by net/rules.js
  const used = slots.map((info, slot) => info && { ...info, slot }).filter(Boolean);
  w.few = used.length <= 3 && mode !== 'garden';
  const homes = homesFor(a, used);
  used.forEach((info, k) => {
    const m = addMower(w, info.slot, info, homes[k]);
    w.homes.push({ ...homes[k], value: m.value, slot: m.slot });
  });
  if (mode === 'rumble' || mode === 'feud') paintHomes(w.lawn, w.homes, TURF.home);
  w.lawn.take();
  call(w, 'setup');
  return w;
}
/** Run a hook of the mode and its systems. The first result that is not undefined, null or false wins. */
export function call(w, hook, ...args) {
  let result = w.rules[hook]?.(w, ...args);
  if (result) return result;
  for (const s of w.rules.systems ?? []) {
    const r = s[hook]?.(w, ...args);
    if (r && !result) result = r;
  }
  return result;
}
/** Tell everybody. Fields: see EVENTS in protocol.js */
export const emit = (w, type, fields = {}) => w.out.push({ type, ...fields });
export const live = (w) => w.mowers.filter(Boolean);
export const rivals = (m, o) => o !== m && o.value !== m.value;
const boostOf = (m) => MOWERS[m.type].boost;
/** Nobody can touch it: thrown into the air or in the middle of a hop. */
export const flying = (m) => m.air > 0 || (m.dash > 0 && m.arc > 0);

/** A thing that moves by itself. Pages see id, kind, x, y, z, yaw, state and by, add your own fields for the rules. @returns {Mover} */
export function addMover(w, mover) {
  const used = new Set(w.movers.map((o) => o.id));
  do w.moverId = (w.moverId + 1) % 64;
  while (used.has(w.moverId) && used.size < 64);
  const o = { x: 0, y: 0, z: 0, yaw: 0, state: 0, by: -1, ...mover, id: w.moverId };
  w.movers.push(o);
  return o;
}
export function dropMover(w, o) {
  const k = w.movers.indexOf(o);
  if (k >= 0) w.movers.splice(k, 1);
}

export function addMower(w, slot, info, home) {
  const type = info.look[1], t = MOWERS[type];
  const m = {
    slot, seat: info.seat ?? null, name: info.name, color: info.color, team: info.team ?? 0, look: info.look, bot: info.bot ?? '', type, mass: t.mass,
    value: (info.lawn ?? info.color) + 1, home, revenge: info.revenge ?? -1,
    // pose
    x: home.x, y: 0, z: home.z, yaw: home.yaw, v: 0, sx: 0, sz: 0, dash: 0, arc: 0, skips: 0, landed: -9, turn: 0, hit: 0, last: { x: home.x, z: home.z, yaw: home.yaw }, trail: [],
    // who drives. auto: bot or autopilot. held: seconds the host keeps control. epoch: see PLAN, "Who moves a mower"
    auto: !info.seat, away: false, idle: 0, goal: null, stick: { x: 0, z: 0 }, epoch: 0, held: 0, room: 0, far: 0, brain: {},
    stun: 0, air: 0, airTime: 0.9, airUp: 1.2, push: { x: 0, z: 0 }, since: w.t, owner: info.owner ?? null,
    // timers in seconds
    cool: 0, charges: 1, safe: 0, zoom: 0, frenzy: 0, turbo: 0, mega: 0, magnet: 0, throwing: 0,
    double: 0, item: 0, combo: 0, grace: 0, flow: 0,
    // pack and money
    pack: [], tower: '', clip: 0, goldClip: 0, tint: BALE_GRASS, coins: 0, taken: 0, level: [0, 0, 0, 0, 0], cards: info.cards ?? [], offer: null, offerT: 0,
    sell: null, base: undefined, width: t.saw, fresh: 0, touched: false, checkAt: 0, ground: 1, flags: 0,
    stat: { cut: 0, stolen: 0, lost: 0, worst: 0, rams: 0, hit: 0, bites: 0, passed: 0, frenzy: 0, frenzies: 0, gold: 0, loops: 0, best: 0, late: 0, air: 0, fence: 0, sheep: 0, ducks: 0, rope: 0, bought: 0, by: Array(SLOTS).fill(0) },
  };
  m.charges = chargesMax(m);
  w.mowers[slot] = m;
  return m;
}
export const packSize = (w, m) => (w.mode === 'garden' ? m.packRoom ?? 12 : MOWERS[m.type].pack + (PACK.sizes[m.level[2]] - PACK.sizes[0]));
export const chargesMax = (m) => (MOWERS[m.type].boost.charges ?? 1) + (m.cards.includes('twin') ? 1 : 0);
export function sawWidth(w, m) {
  let width = MOWERS[m.type].saw + 0.5 * m.level[0] + (m.cards.includes('arms') ? 0.6 : 0) + (m.extraSaw ?? 0);
  if (w.mode === 'garden') width = m.sawBase ?? 2.6;
  if (m.frenzy > 0) width *= COMBO.frenzySaw;
  if (m.mega > 0) width *= ITEMS.find((i) => i.id === 'mega').saw;
  if (w.rush) width *= RUMBLE.rushSaw;
  return Math.min(7.8, width);
}
function flagsOf(w, m) {
  return (
    (m.dash > 0 && F.BOOST) | (m.stun > 0 && F.STUN) | (m.safe > 0 && F.SAFE) | (m.frenzy > 0 && F.FRENZY) | (m.pack.length >= packSize(w, m) && F.FULL) |
    (m.sell && F.SELL) | (m.zoom > 0 && F.ZOOM) | (m.turbo > 0 && F.TURBO) | (m.mega > 0 && F.MEGA) | (m.magnet > 0 && F.MAGNET) | (m.double > 0 && F.DOUBLE) |
    (m.combo >= COMBO.steps[3] && F.FIRE) | (m.auto && !m.bot && F.AUTO) | ((m.auto || m.held > 0 || w.t < 0 || w.pause > 0 || w.frozen || w.over) && F.HELD) | (m.throwing > 0 && F.THROW) |
    (w.movers.some((o) => o.kind === 'goose' && o.by === m.slot) && F.HUNTED) | (w.crown === m.slot && F.CROWN)
  );
}

// ---- one step ----------------------------------------------------------------------------------------------------

export function stepWorld(w, dt) {
  if (w.pause > 0) {
    w.pause = Math.max(0, w.pause - dt);
    for (const m of live(w)) (m.held = w.pause), (m.v = 0), (m.flags = flagsOf(w, m));
    return;
  }
  const before = w.t;
  w.t += dt;
  const running = w.t >= 0 && !w.over && !w.frozen;
  for (const m of live(w)) {
    timers(w, m, dt, running);
    m.last = { x: m.x, z: m.z, yaw: m.yaw };
    if (running) move(w, m, dt);
    m.trail.push(m.x, m.z);
    if (m.trail.length > 20) m.trail.splice(0, 2);
  }
  if (!running) return;
  if (before < 0)
    for (const m of live(w)) {
      m.held = 0;
      if (m.early) launch(w, m, 1);
    }
  for (const m of live(w)) if (m.stun <= 0 && !flying(m) && m.throwing <= 0) mow(w, m, dt);
  saws(w, dt);
  contacts(w);
  for (const m of live(w)) {
    pickUp(w, m);
    stall(w, m, dt);
    offers(w, m, dt);
  }
  w.loose = w.loose.filter((b) => w.t - b.at < PACK.vanish);
  crown(w);
  w.rules.step?.(w, dt);
  for (const s of w.rules.systems ?? []) s.step?.(w, dt);
  w.over ??= w.rules.over?.(w) ?? null;
}

function timers(w, m, dt, running) {
  m.width = sawWidth(w, m);
  m.load = m.pack.length / packSize(w, m);
  m.flags = flagsOf(w, m);
  if (!running) return;
  for (const k of ['safe', 'zoom', 'turbo', 'mega', 'magnet', 'throwing', 'stun', 'air', 'held']) m[k] = Math.max(0, m[k] - dt);
  if (m.charges < chargesMax(m)) {
    m.cool -= dt * (m.turbo > 0 ? 2 : 1) * (w.rush ? 2 : 1);
    if (m.cool <= 0) (m.charges++, (m.cool = m.charges < chargesMax(m) ? coolTime(m) : 0));
  }
  if (flying(m)) m.stat.air += dt;
  if (m.frenzy > 0) {
    m.stat.frenzy += dt;
    m.frenzy -= dt;
    m.combo = Math.max(0, m.frenzy / COMBO.frenzy);
    if (m.frenzy <= 0) (m.combo = m.frenzy = 0), emit(w, 'frenzy', { slot: m.slot, on: 0 });
  }
}
export const coolTime = (m) => RAM.cool[m.level[4]] ?? RAM.cool.at(-1);

/** Take control of a mower for some seconds. The player's page shows our pose until we let go, then drives on from there. */
export function hold(m, seconds) {
  m.held = Math.max(m.held, seconds);
  m.epoch = (m.epoch + 1) % 16;
  m.goal = null;
  m.far = 0;
}

/** The horn. Neat Nigel freezes when he hears one. */
export function honk(w, m) {
  if (w.t < (m.honkAt ?? -9)) return;
  m.honkAt = w.t + 0.2;
  w.honks = [...w.honks.slice(-7), { slot: m.slot, x: m.x, z: m.z, t: w.t }];
  emit(w, 'honk', { slot: m.slot, horn: m.look[4] });
}
/** Up into the air and down again. The pack is not touched. For loops, bites, molehills, geysers. */
export function toss(w, m, seconds = 0.9, up = 1.2, push = null) {
  m.air = m.airTime = seconds;
  m.airUp = up;
  m.push = push ?? { x: 0, z: 0 };
  hold(m, seconds);
}

function move(w, m, dt) {
  const t = traits(m), up = m.dash > 0 && m.arc > 0;
  m.y = m.air > 0 ? Math.sin((1 - Math.min(1, m.air / m.airTime)) * Math.PI) * m.airUp : 0;
  if (m.stun > 0 || m.air > 0) {
    // thrown or spinning: slide with what is left of the push
    const p = { x: m.x + m.push.x * dt, z: m.z + m.push.z * dt };
    collide(w.arena, p, DRIVE.radius);
    m.x = p.x;
    m.z = p.z;
    m.push.x *= 1 - 3 * dt;
    m.push.z *= 1 - 3 * dt;
    m.v = 0;
    m.dash = m.arc = 0;
    if (m.stun > 0) m.yaw = wrap(m.yaw + 14 * dt);
    return;
  }
  if (m.auto) {
    const stick = think(w, m, dt) ?? { x: 0, z: 0 };
    m.stick = stick;
    driveStep(m, stick, dt, t, w.arena, m.ground);
    if (!flying(m)) pushOut(m, m.mass, live(w).filter((o) => o !== m && !flying(o)), w.arena);
  } else if (m.held <= 0) follow(w, m, dt, t);
  else m.dash = m.arc = 0;
  if (up) {
    if (m.dash > 0) m.y = hopHeight(m, boostOf(m));
    else land(w, m);
  }
  if (m.hit > 4) {
    m.stat.fence++;
    emit(w, 'splash', { slot: m.slot, x: m.x, z: m.z, what: surfaceAt(w.arena, m.x + Math.sin(m.yaw) * 1.2, m.z + Math.cos(m.yaw) * 1.2) });
  }
}
/** Bring a player's mower to the pose their page reported, never faster than it could have driven. */
function follow(w, m, dt, t) {
  const g = m.goal, max = topSpeed(t, m.dash > 0 || w.t - (m.lastDash ?? -9) < (boostOf(m).time ?? BOOST.time) + BOOST.grace);
  m.room = Math.min(max * 0.5, m.room + max * dt);
  if (m.dash > 0 && (m.dash -= dt) <= 0) {
    // Their page hops on over water, so we do as well.
    if (m.arc > 0 && m.skips < BOOST.skips && g && wet(w.arena, g.x, g.z)) (m.dash = m.arc = BOOST.skip), m.skips++, (m.lastDash = w.t);
    else m.dash = 0;
  }
  if (!g) return;
  const k = g.eta > dt ? dt / g.eta : 1;
  g.eta = Math.max(0, g.eta - dt);
  let dx = (g.x - m.x) * k, dz = (g.z - m.z) * k;
  const d = Math.hypot(dx, dz), part = d > m.room ? m.room / d : 1;
  m.room -= d * part;
  m.far = part < 1 ? m.far + dt : 0;
  const p = { x: m.x + dx * part, z: m.z + dz * part };
  // Our copy trails behind the reported pose. After a hop it may still be over the pond, let it catch up first.
  if (!(t.fly && (m.dash > 0 || w.t - m.landed < 0.35))) collide(w.arena, p, DRIVE.radius - 0.1);
  m.x = p.x;
  m.z = p.z;
  m.yaw = wrap(m.yaw + wrap(g.yaw - m.yaw) * k);
  m.v = Math.min(max, Math.max(0, g.v));
  // The page and the host disagree for too long: the host's pose counts, the page starts again from there.
  if (Math.hypot(g.x - m.x, g.z - m.z) > 4 && (m.far += dt) > 0.7) hold(m, 0.05);
}
/** A checked pose from protocol.readPose(). */
export function report(w, m, pose) {
  if (pose.sx || pose.sz || pose.v > 0.5) m.idle = 0;
  if (m.auto || m.held > 0 || pose.epoch !== m.epoch) return;
  const { arena } = w;
  m.stick = { x: pose.sx, z: pose.sz };
  m.lag = pose.lag;
  m.goal = { x: Math.max(-arena.w / 2, Math.min(arena.w / 2, pose.x)), z: Math.max(-arena.h / 2, Math.min(arena.h / 2, pose.z)), yaw: pose.yaw, v: pose.v, eta: 0.075 };
}

/**
 * BOOST. The same button does what the mower type says. at: w.t at which the player pressed it on their own screen (guests see
 * MOW! a little later than the host), only believed when it is plausible.
 */
export function boost(w, m, at = w.t) {
  const pressed = Number.isFinite(at) ? Math.min(w.t, Math.max(w.t - 1, at)) : w.t;
  if (pressed < -BOOST.rocket) return; // too early for a rocket start: nothing happens
  if (w.t < 0) return void (m.early = true);
  const rocket = pressed <= BOOST.rocket && !m.rocket && w.mode !== 'lobby';
  if (w.over || w.frozen || w.pause > 0 || m.stun > 0 || m.dash > 0 || m.throwing > 0 || flying(m) || (!rocket && m.charges < 1) || call(w, 'boost', m)) return;
  if (!rocket) {
    if (m.charges === chargesMax(m)) m.cool = coolTime(m);
    m.charges--;
  }
  launch(w, m, rocket ? 1 : 0);
}
function launch(w, m, rocket = 0) {
  const b = boostOf(m);
  m.early = false;
  if (rocket) m.rocket = true;
  m.safe = 0;
  m.rammed = [];
  m.lastDash = w.t;
  if (b.kind === 'throw') {
    m.throwing = b.time;
    addMover(w, { kind: 'saw', by: m.slot, yaw: m.yaw, y: 0.3, ...sawAt(m), dir: m.yaw, age: 0, hits: [] });
  } else startDash(m, b);
  emit(w, 'boost', { slot: m.slot, rocket });
}
/** Lily Hover comes down on somebody's hay. */
function land(w, m) {
  const b = boostOf(m), at = m.auto || !m.goal ? m : m.goal;
  m.arc = 0;
  m.y = 0;
  m.landed = w.t;
  for (const o of live(w)) if (rivals(m, o) && !flying(o) && Math.hypot(o.x - at.x, o.z - at.z) < b.land && !m.rammed?.includes(o.slot)) ram(w, m, o, 3);
}
/** Saw Slinger: the saw flies out and back, cuts a stripe and robs whoever stands in the way. */
function saws(w, dt) {
  for (const o of w.movers.filter((q) => q.kind === 'saw')) {
    const m = w.mowers[o.by], b = m && boostOf(m);
    o.age += dt;
    if (!m || b.kind !== 'throw' || o.age >= b.time || m.stun > 0 || m.air > 0) {
      if (m) m.throwing = 0;
      dropMover(w, o);
      continue;
    }
    const cut = w.rules.cut ?? cutTurf, steps = 3;
    let fell = 0;
    for (let k = 1; k <= steps; k++) {
      Object.assign(o, sawFlight(m, o.dir, (o.age - dt + (dt * k) / steps) / b.time, b));
      w.lawn.under(o.x, o.z, o.dir, b.stripe, SAW.depth, (i) => (fell += cut(w, m, i) === 1));
    }
    o.yaw = wrap(o.dir + o.age * 25);
    m.ground = 1;
    combo(w, m, dt, fell);
    rings(w, m, o);
    for (const v of live(w)) if (rivals(m, v) && !flying(v) && !o.hits.includes(v.slot) && nearest(m, v, o) < 1.3) o.hits.push(v.slot), ram(w, m, v, 4);
  }
}

// ---- cutting -------------------------------------------------------------------------------------------------------

function mow(w, m, dt) {
  const cut = w.rules.cut ?? cutTurf;
  let fell = 0, own = 0, seen = 0, tough = 0;
  w.lawn.sweep(m.last, m, m.width, SAW.depth, SAW.ahead, (i) => {
    seen++;
    if (w.lawn.own[i] === m.value) own++;
    const what = cut(w, m, i);
    fell += what === 1;
    tough += what === 2;
  });
  m.ground = (w.rules.ground ?? groundOf)({ fell, tough, own, seen });
  combo(w, m, dt, fell);
  rings(w, m, sawAt(m));
}
/** The saw at `at` touched older turf of its own colour: is there a ring now? */
function rings(w, m, at) {
  if (m.touched && m.fresh >= LOOP.minFresh && w.t >= m.checkAt) closeLoop(w, m, at);
  m.touched = false;
}
/** Two saws on the same tuft: it stays with the closer one. Otherwise it would change hands in every step and feed both combos. */
function contested(mowers, m, value, x, z) {
  for (const o of mowers) {
    if (!o || o === m || o.value !== value || o.y > 0.1 || o.flags & (F.STUN | F.THROW)) continue;
    const dx = x - o.x, dz = z - o.z, s = Math.sin(o.yaw), c = Math.cos(o.yaw);
    if (Math.abs(dx * s + dz * c - SAW.ahead) > SAW.depth / 2 || Math.abs(dx * c - dz * s) > o.width / 2) continue;
    if (Math.hypot(dx, dz) <= Math.hypot(x - m.x, z - m.z)) return true;
  }
  return false;
}
/** Versus lawn: everything that is not yours becomes yours. Only grown grass pays. */
export function cutTurf(w, m, i) {
  const { lawn } = w, old = lawn.own[i];
  if (old === m.value) {
    if (w.t - lawn.at[i] > LOOP.oldAge) m.touched = true;
    return 0;
  }
  if (lawn.home[i] && lawn.home[i] !== m.value) return 0;
  if (old !== WILD && old !== GOLDEN && contested(w.mowers, m, old, lawn.x(i), lawn.z(i))) return 0;
  const pays = old === WILD || w.t - lawn.at[i] > TURF.regrow;
  lawn.set(i, m.value, w.t);
  m.fresh++;
  m.stat.cut++;
  if (old === GOLDEN) {
    m.stat.gold++;
    m.goldClip++;
    if (m.goldClip >= PACK.goldCells) (m.goldClip -= PACK.goldCells), addBale(w, m, BALE_GOLD);
  } else if (pays) {
    m.tint = old === WILD ? BALE_GRASS : old - 1;
    clippings(w, m, 1);
  }
  return 1;
}
/** Same question as cutTurf for the pages that only draw. */
export function predictTurf({ lawn, value, m, mowers }, i) {
  const old = lawn.own[i];
  if (old === value || (lawn.home[i] && lawn.home[i] !== value)) return 0;
  return mowers && old !== WILD && old !== GOLDEN && contested(mowers, m, old, lawn.x(i), lawn.z(i)) ? 0 : 1;
}
/** After every change of a pack: the text the pages draw it from. */
export const tower = (m) => (m.tower = m.pack.map((v) => v.toString(16)).join(''));
export function clippings(w, m, amount, perBale = PACK.clippings) {
  if (m.pack.length >= packSize(w, m)) return;
  m.clip += amount / perBale;
  while (m.clip >= 1) {
    m.clip -= 1;
    if (!addBale(w, m, m.tint)) return void (m.clip = 0);
  }
}
export function addBale(w, m, value) {
  if (m.pack.length >= packSize(w, m)) return false;
  m.pack.push(value);
  tower(m);
  emit(w, 'bale', { slot: m.slot, value });
  if (m.pack.length >= packSize(w, m)) emit(w, 'full', { slot: m.slot });
  return true;
}
function combo(w, m, dt, fell) {
  if (m.frenzy > 0) return;
  const fire = m.combo >= COMBO.steps[3];
  m.flow = m.flow * (1 - 10 * dt) + fell; // cells in about the last 0.1 s
  if (m.flow >= COMBO.minCells) (m.grace = COMBO.grace), (m.combo += dt / COMBO.fill);
  else if ((m.grace -= dt) <= 0) m.combo = Math.max(0, m.combo - COMBO.drain * dt);
  if (!fire && m.combo >= COMBO.steps[3]) emit(w, 'fire', { slot: m.slot });
  if (m.combo >= 1) {
    m.combo = 1;
    m.frenzy = COMBO.frenzy;
    m.flow = 0;
    m.stat.frenzies++;
    m.rammed = [];
    emit(w, 'frenzy', { slot: m.slot, on: 1 });
  }
}

function closeLoop(w, m, at) {
  m.checkAt = w.t + LOOP.checkEvery;
  m.fresh = 0;
  const few = w.few ? LOOP.few : LOOP;
  const cap = w.mode === 'lobby' ? 0.3 : m.cards.includes('loops') ? Math.max(few.cap, 0.08) : few.cap;
  const cells = w.lawn.enclosed(m.value, at.x, at.z, w.t, { edge: few.edge, fresh: few.fresh, cap, tidy: LOOP.tidy });
  if (!cells.length) return;
  let pay = 0;
  const inside = new Set(cells);
  for (const i of cells) {
    if (w.lawn.own[i] === WILD || w.t - w.lawn.at[i] > TURF.regrow) pay++;
    w.lawn.set(i, m.value, w.t, true);
  }
  const part = cells.length / w.arena.mowable;
  if (part >= LOOP.shout) {
    m.zoom = ZOOM.time;
    m.stat.loops++;
    m.stat.best = Math.max(m.stat.best, part);
  }
  emit(w, 'loop', { slot: m.slot, x: at.x, z: at.z, count: cells.length, cells: encodeCells(w.lawn, cells.sort((a, b) => a - b)), pay: Math.round(pay * LOOP.pay) });
  clippings(w, m, pay * LOOP.pay);
  if (cells.length < LOOP.launch) return;
  for (const o of live(w)) {
    if (!rivals(m, o) || flying(o) || o.safe > 0 || !inside.has(w.lawn.index(o.x, o.z))) continue;
    const lost = scatter(w, o, Math.ceil(o.pack.length / 2), m);
    o.safe = RAM.safe;
    if (o.frenzy <= 0) o.combo = 0;
    toss(w, o);
    emit(w, 'looped', { slot: o.slot, by: m.slot, lost });
  }
}

// ---- pack, stall, upgrades -----------------------------------------------------------------------------------------------

/** Bales jump off a mower and lie on the lawn. Golden ones first. @returns {number} how many */
export function scatter(w, m, count, by) {
  let n = 0;
  for (; n < count && m.pack.length; n++) {
    const gold = m.pack.lastIndexOf(BALE_GOLD), value = m.pack.splice(gold >= 0 ? gold : m.pack.length - 1, 1)[0];
    const a = w.rng.range(0, Math.PI * 2), r = w.rng.range(RAM.throwMin, RAM.throwMax), p = { x: m.x + Math.sin(a) * r, z: m.z + Math.cos(a) * r };
    collide(w.arena, p, 0.5);
    w.nextId = (w.nextId + 1) % 128;
    w.loose.push({ id: w.nextId, x: p.x, z: p.z, value, from: m.slot + 1, at: w.t });
    if (w.loose.length > PACK.maxLoose) w.loose.shift();
  }
  tower(m);
  m.stat.lost += n;
  m.stat.worst = Math.max(m.stat.worst, n);
  if (by?.slot >= 0) (by.stat.stolen += n), (m.stat.by[by.slot] += n);
  return n;
}
function pickUp(w, m) {
  if (m.stun > 0 || m.air > 0) return;
  let count = 0, gold = 0, x = 0, z = 0;
  w.loose = w.loose.filter((b) => {
    if (w.t - b.at < PACK.freeAfter || Math.hypot(b.x - m.x, b.z - m.z) > PACK.pickup || m.pack.length >= packSize(w, m)) return true;
    m.pack.push(b.value);
    count++;
    gold += b.value === BALE_GOLD;
    x = b.x;
    z = b.z;
    return false;
  });
  if (!count) return;
  tower(m);
  emit(w, 'take', { slot: m.slot, x, z, count, gold });
}
/** Coins for one bale. The Big Garden replaces the table. */
export const baleCoins = (value) => (value === BALE_GOLD ? PACK.gold : PACK.coin);
function priceOf(w, m, value, pay) {
  const twice = m.double > 0 ? (m.double--, 2) : 1;
  return Math.round((w.rules.price ?? baleCoins)(value) * pay * twice);
}
/** Sell the whole pack wherever the mower is. @returns {number} coins */
export function sellAll(w, m) {
  const count = m.pack.length;
  let coins = 0;
  while (m.pack.length) coins += priceOf(w, m, m.pack.pop(), 1);
  if (!count) return 0;
  m.double = 0;
  tower(m);
  earn(w, m, coins);
  emit(w, 'sold', { slot: m.slot, coins, count });
  call(w, 'sold', m);
  return coins;
}
function stall(w, m, dt) {
  const s = !flying(m) && w.arena.stalls.find((q) => (q.team < 0 || q.team === m.team) && onRug(q, m.x, m.z));
  if (!s || (!m.pack.length && !m.sell)) return endSale(w, m);
  m.sell ??= { coins: 0, count: 0, due: 0 };
  m.sell.due += dt * PACK.sellPerSecond * (m.cards.includes('quick') && s.team >= 0 ? 2 : 1);
  while (m.sell.due >= 1 && m.pack.length) {
    m.sell.due--;
    const price = priceOf(w, m, m.pack.pop(), s.pay * (m.cards.includes('quick') && s.team >= 0 ? 1.25 : 1));
    m.sell.coins += price;
    m.sell.count++;
    earn(w, m, price);
  }
  if (!m.pack.length) endSale(w, m);
}
function endSale(w, m) {
  if (!m.sell) return;
  if (m.sell.count) {
    m.double = 0; // the next sale pays double, not the next twenty bales
    emit(w, 'sold', { slot: m.slot, coins: m.sell.coins, count: m.sell.count });
    call(w, 'sold', m);
  }
  m.sell = null;
  tower(m);
}
export function earn(w, m, coins) {
  m.coins += coins;
}
function offers(w, m, dt) {
  if (w.mode === 'garden' || w.mode === 'lobby') return;
  if (m.offer) {
    m.offerT -= dt;
    if (m.offerT <= 0 || (m.auto && m.offerT < PICK_TIME - 1)) choose(w, m, 0, true);
  } else if (m.taken < PICK_AT.length && m.coins >= PICK_AT[m.taken]) {
    const open = PICKS.map((p, i) => i).filter((i) => m.level[i] < PICKS[i].max);
    if (open.length < 2) return void m.taken++;
    m.offer = w.rng.shuffle(open).slice(0, 2);
    m.offerT = PICK_TIME;
    emit(w, 'offer', { slot: m.slot, a: m.offer[0], b: m.offer[1] });
  }
}
export function choose(w, m, n, auto = false) {
  if (!m.offer) throw Error('No upgrade to pick');
  const pick = m.offer[n === 1 ? 1 : 0];
  m.level[pick]++;
  m.taken++;
  m.offer = null;
  emit(w, 'pick', { slot: m.slot, pick, level: m.level[pick], auto });
}

// ---- mowers meet -----------------------------------------------------------------------------------------------------------

/** Distance of b to a point, now and where the page of `a` drew b a moment ago: the attacker aims at what they see. */
function nearest(a, b, at) {
  const back = Math.min(b.trail.length / 2 - 1, Math.round((a.lag ?? 0) * 30)), k = b.trail.length - 2 - back * 2;
  return Math.min(Math.hypot(b.x - at.x, b.z - at.z), Math.hypot(b.trail[k] - at.x, b.trail[k + 1] - at.z));
}
function contacts(w) {
  const all = live(w);
  for (const a of all) {
    if (a.stun > 0 || flying(a)) continue;
    const front = sawAt(a), kind = boostOf(a);
    let hot = a.dash > 0 && (a.rammed?.length ?? 0) < (kind.through ?? 1) ? (kind.kind === 'bulldoze' ? 6 : 0) : -1;
    if (hot < 0 && a.frenzy > 0) hot = 1;
    for (const b of all) {
      if (b === a || b.stun > 0 || flying(b) || nearest(a, b, front) > RAM.reach) continue;
      if (call(w, 'touch', a, b, hot)) continue;
      if (hot >= 0 && rivals(a, b) && !a.rammed?.includes(b.slot)) ram(w, a, b, hot);
      else if (hot < 0 && a.v > 3 && w.t > (a.bumpAt ?? 0) && Math.hypot(a.x - b.x, a.z - b.z) < DRIVE.radius * 2 + 0.25) {
        a.bumpAt = b.bumpAt = w.t + 0.9;
        emit(w, 'shove', { by: a.slot, to: b.slot, x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 });
      }
      if (a.stun > 0) break;
    }
  }
}
/**
 * how: see EVENTS.ram. Also for bombs, landings, saws and golf balls: then `a` may be far away and `from` is where the hit came from.
 * more: added to the share of the pack that gets lost.
 */
export function ram(w, a, b, how, more = 0, from = a) {
  if (w.mode === 'garden' || flying(b)) return;
  if (how !== 2 && how !== 4 && how !== 5) (a.rammed ??= []).push(b.slot); // bombs and saws do not use up the dash
  if (b.safe > 0 || b.frenzy > 0) return void emit(w, 'blocked', { by: a.slot, to: b.slot, x: b.x, z: b.z });
  const dx = b.x - from.x, dz = b.z - from.z, d = Math.hypot(dx, dz) || 1, facing = Math.cos(wrap(b.yaw - a.yaw)), charge = how === 0 || how === 6;
  if (charge && b.dash > 0 && facing < -0.5) {
    for (const [m, s] of [[a, -1], [b, 1]]) {
      scatter(w, m, 1, m === a ? b : a);
      Object.assign(m, { dash: 0, arc: 0, push: { x: (dx / d) * s * 11, z: (dz / d) * s * 11 }, stun: 0.35 });
      hold(m, 0.35);
    }
    return void emit(w, 'clang', { by: a.slot, to: b.slot, x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 });
  }
  const rear = (charge || how === 1) && facing > 0.6, kind = boostOf(a), bumper = b.cards.includes('bumper'), revenge = a.revenge === b.slot;
  const level = RAM.share[a.level[4]] ?? RAM.share[0];
  const share = more + (bumper ? 0.2 : how === 3 || how === 4 ? (kind.share ?? 0.25) + level - RAM.share[0] : level + (how === 0 ? kind.more ?? 0 : 0));
  if (revenge) a.revenge = -1;
  const lost = scatter(w, b, Math.max(RAM.min, Math.ceil(b.pack.length * share)) + (rear ? RAM.rear : 0) + (revenge ? RAM.revenge : 0), a);
  b.stun = bumper ? 0.3 : RAM.stun;
  b.safe = RAM.safe;
  b.combo = 0;
  b.push = { x: (dx / d) * RAM.slide * 3, z: (dz / d) * RAM.slide * 3 };
  b.stat.hit++;
  hold(b, b.stun);
  a.stat.rams++;
  emit(w, 'ram', { by: a.slot, to: b.slot, x: b.x, z: b.z, lost, rear, how, revenge });
  call(w, 'ram', a, b, how, lost);
}

function crown(w) {
  let best = -1;
  for (const m of live(w)) if (best < 0 || w.lawn.count[m.value] > w.lawn.count[w.mowers[best].value]) best = m.slot;
  w.crown = w.mode === 'rumble' ? best : -1;
}
export { setProp, distAt, BOTS, LAWN };
