// The page's half: owns createNet(), drives the own mower, keeps the lawn mirror and builds the Frame (see protocol.js)
// that the view, the menus and the sound read. No DOM, no three.js, so fake-room tests can run many of these.
import { createNet } from '../../../../shared/net.js';
import { createInterpolator } from '../../../../shared/interp.js';
import { SLOTS, BOOST, TURF, PACK, SAW } from '../tune.js';
import { MOWERS } from '../content.js';
import { F, MOVERS, decodeSnapshot, packPose } from '../protocol.js';
import { buildArena, setProp, surfaceAt } from '../sim/arenas.js';
import { paintHomes, markHome, NEVER, MOWN } from '../sim/lawn.js';
import { driveStep, pushOut, traits, wrap, groundOf, startDash, hopHeight, sawFlight } from '../sim/drive.js';
import { predictTurf } from '../sim/world.js';
import { RULES } from '../sim/rules/index.js';
import { createRules, resume } from './rules.js';
import { Mirror } from './mirror.js';

/** Events of the own mower that this page shows without waiting for the host. */
const OWN = new Set(['boost', 'honk', 'splash']);

export function createClient(game, { onPhase, onShared } = {}) {
  const cars = createInterpolator({ yaw: 'angle', v: 'linear', width: 'linear', combo: 'linear' }, { snap: 5 });
  const things = createInterpolator({ yaw: 'angle' }, { snap: 7 });
  const views = Array.from({ length: SLOTS }, (_, slot) => ({ slot, last: null }));
  const me = { x: 0, z: 0, yaw: 0, v: 0, sx: 0, sz: 0, dash: 0, turn: 0, hit: 0, epoch: -1, stick: { x: 0, z: 0 }, offX: 0, offZ: 0, ground: 1, arc: 0, skips: 0, throwing: 0, dir: 0, early: false, rocket: false, presses: [], honkAt: -9 };
  let world = null, arena = null, mirror = null, early = [], newest = null, time = 0, title = true, local = [], watched = -1;
  // While the host is away their clock stands still, ours does not. It takes net.js three seconds to notice, so until then we
  // subtract the difference ourselves. goesOn: host ms at which a stopped match continues.
  let backAt = -9, skew = 0, goesOn = 0;
  const clock = () => net.time() - skew;
  const saws = new Map(); // flying saws we drew last time, by mover id

  const net = createNet(game, {
    ...createRules({ refused: () => net.stats.retries }),
    onSnapshot(text, info) {
      const d = decodeSnapshot(text);
      if (!d || (world && d.world !== world.id % 64)) return;
      const lead = info.local || time - backAt > 8 ? 0 : net.time() - info.time;
      skew = lead < 600 ? 0 : skew ? Math.min(skew, lead) : lead;
      const at = d.pause ? info.time + d.pause * 1000 : 0;
      if (!at || Math.abs(at - goesOn) > 150) goesOn = at;
      if (info.reset) (cars.reset(), things.reset());
      cars.push(info.time, d.mowers.map((m) => [m.slot, m]));
      things.push(info.time, d.movers.map((m) => [m.id, m]));
      newest = d;
    },
    onShared(shared, changed) {
      if (changed.includes('world')) enter(shared.world);
      // Gates, walls and fences. Arrives with every change and for everybody who joins later.
      if (arena && shared.props?.length === arena.props.length) for (let i = 0; i < shared.props.length; i++) setProp(arena, i, shared.props[i] === '1');
      onShared?.(shared, changed);
    },
    onEvent(name, data, { time: at }) {
      if (name !== 'f') return;
      if (mirror && data[0] === mirror.world) mirror.push(at, data);
      else (early.push([at, data]), early.length > 60 && early.shift());
    },
    onPhase(phase, before) {
      if (before === 'host-away') (backAt = time), (skew = 0), cars.reset(), things.reset();
      // The host lost the connection for a moment and everybody stood still: 3, 2, 1 before it goes on.
      if (phase === 'live' && before === 'reconnecting' && net.isHost) resume(net.state, net.ctx);
      onPhase?.(phase, before);
    },
  });

  function enter(next) {
    if (!next || next.id === world?.id) {
      // Somebody joined at a new porch: their patch is safe from now on. The paint itself comes with the lawn frames.
      if (next && mirror && next.mode !== 'garden') for (const [x, z, value] of next.homes.slice(world.homes.length)) markHome(mirror.lawn, x, z, value, TURF.home);
      return void (world = next ?? world);
    }
    world = next;
    arena = buildArena(next.arena, next.size);
    mirror = new Mirror(arena, next.id, () => net.act('full'));
    if (next.mode === 'rumble' || next.mode === 'feud') paintHomes(mirror.lawn, next.homes.map(([x, z, value]) => ({ x, z, value })), TURF.home);
    mirror.settle();
    for (const [at, data] of early) mirror.push(at, data);
    early = [];
    cars.reset();
    things.reset();
    newest = null;
    Object.assign(me, { epoch: -1, dash: 0, arc: 0, throwing: 0, early: false, rocket: false, presses: [] });
    saws.clear();
    for (const v of views) v.last = null;
  }

  /** @type {import('../protocol.js').Frame} */
  const frame = { time: 0, dt: 0, link: 'joining', screen: 'lobby', mode: 'lobby', shared: {}, worldId: 0, arena: null, lawn: null, t: 0, left: 0, me: -1, view: 0, mowers: Array(SLOTS).fill(null), movers: [], loose: [], share: Array(10).fill(0), order: [], events: [], cuts: [], gap: null, lobby: null, startsIn: 0 };

  function build(dt) {
    time += dt;
    const shared = net.shared ?? {}, L = shared.lobby;
    Object.assign(frame, { time, dt, link: net.phase, shared, lobby: L, events: local, cuts: [] });
    local = [];
    if (!world || !L) return null;
    const now = clock() - net.delay, t = (now - world.t0) / 1000, slots = shared.slots ?? [];
    frame.screen = net.phase === 'solo' && title && L.phase === 'lobby' ? 'title' : L.phase;
    // A new host or one who came back: the match goes on after another 3, 2, 1.
    const again = L.phase === 'play' ? resting() : 0;
    if (again) frame.screen = 'countdown';
    Object.assign(frame, { worldId: world.id, mode: world.mode, arena, lawn: mirror.lawn, t, left: Math.min(world.len, Math.max(0, world.len - Math.max(0, t))), startsIn: L.phase === 'countdown' ? Math.max(0, (L.startsAt - clock()) / 1000) : again });
    frame.me = slots.findIndex((q) => q?.seat && q.seat === net.me?.id);
    for (const e of mirror.advance(now, t, newest?.n ?? 0, 0.6 + (net.delay + net.rtt) / 1000)) {
      e.me = [e.slot, e.by, e.to].includes(frame.me) && frame.me >= 0;
      // These we showed the moment the button was pressed.
      if (!(OWN.has(e.type) && e.slot === frame.me && frame.me >= 0)) frame.events.push(e);
    }
    const drawn = cars.sample(now), rule = RULES[world.mode].predict ?? predictTurf;
    for (let slot = 0; slot < SLOTS; slot++) frame.mowers[slot] = drawn.has(slot) && slots[slot] ? view(views[slot], drawn.get(slot), slots[slot]) : null;
    const mine = frame.mowers[frame.me];
    if (mine) driveMine(mine, dt);
    frame.movers = [...things.sample(now).values()].map((o) => ({ ...o, kind: MOVERS[o.kind], by: o.by - 1 }));
    if (mine) mySaw(mine);
    for (const m of frame.mowers) if (m) mow(m, rule, t, shared);
    for (const o of frame.movers) if (o.kind === 'saw') slice(o, rule, t, shared);
    for (const id of saws.keys()) if (!frame.movers.some((o) => o.id === id)) saws.delete(id);
    frame.loose = mirror.loose;
    for (let v = 0; v < 10; v++) frame.share[v] = mirror.lawn.share(v);
    frame.order = frame.mowers.filter(Boolean).sort((a, b) => frame.share[b.value] - frame.share[a.value] || a.slot - b.slot).map((m) => m.slot);
    frame.view = frame.me >= 0 ? frame.me : frame.mowers[watched] ? watched : (frame.order[0] ?? 0);
    return frame;
  }
  /** Seconds until a stopped match goes on, 0 while it runs. */
  const resting = () => Math.max(0, (Math.max(world.resume ?? 0, goesOn) - clock()) / 1000);
  function view(v, row, info) {
    const type = MOWERS[info.look[1]];
    return Object.assign(v, {
      info, value: valueOf(info), mine: v.slot === frame.me, x: row.x, y: row.y, z: row.z, yaw: row.yaw, v: row.v, width: row.width, bales: row.bales,
      pack: (mirror.packs[v.slot] ?? '').slice(0, row.bales).padEnd(row.bales, '9'), clip: row.clip / 15, room: roomOf(info, type), combo: row.combo / 63, cool: row.cool / 31,
      charges: row.charges, item: row.item, offerA: row.offerA, offerB: row.offerB, offerT: row.offerT, rope: row.rope, coins: row.coins, flags: row.flags, epoch: row.epoch,
    });
  }
  const valueOf = (info) => (world.mode === 'feud' ? [3, 6][info.team] : info.color + 1);
  const roomOf = (info, type) => (world.mode === 'garden' ? 12 + 5 * (info.level[2] ?? 0) : type.pack + PACK.sizes[info.level[2] ?? 0] - PACK.sizes[0]);

  /** The own mower answers the stick at once. While the host holds it (stun, flight, autopilot) we show the host's pose. */
  function driveMine(m, dt) {
    const row = newest?.mowers.find((r) => r.slot === m.slot);
    if (!row) return;
    const held = row.flags & F.HELD, kind = boostOf(m);
    if (held || row.epoch !== me.epoch) {
      Object.assign(me, { dash: 0, arc: 0, throwing: 0 });
      if (!held) {
        me.offX = m.x - row.x;
        me.offZ = m.z - row.z;
        Object.assign(me, { x: row.x, z: row.z, yaw: row.yaw, v: row.v, sx: 0, sz: 0, epoch: row.epoch });
      }
      // A touch of the stick tells the host that the player is back.
      net.sendInput(packPose({ ...row, stick: me.stick }, 0));
      if (held) return;
    }
    if (me.early && frame.t > -0.3) (me.early = false), go(m, 1);
    const t = traits({ type: m.info.look[1], level: m.info.level, cards: m.info.cards, load: m.bales / m.room, flags: row.flags, width: row.width, base: world.mode === 'garden' ? 7.6 + 0.7 * (m.info.level[4] ?? 0) : undefined });
    const others = frame.mowers.filter((o) => o && o !== m && !o.y).map((o) => ({ x: o.x, z: o.z, mass: MOWERS[o.info.look[1]].mass }));
    let hit = 0;
    for (let left = Math.min(dt, 0.1); left > 1e-4; ) {
      const step = Math.min(left, 1 / 60);
      left -= step;
      driveStep(me, me.stick, step, t, arena, me.ground);
      hit = Math.max(hit, me.hit);
      if (!me.dash) pushOut(me, MOWERS[m.info.look[1]].mass, others, arena);
    }
    if (hit > 4) frame.events.push({ type: 'splash', slot: m.slot, x: me.x, z: me.z, what: surfaceAt(arena, me.x + Math.sin(me.yaw) * 1.2, me.z + Math.cos(me.yaw) * 1.2), me: true });
    me.throwing = Math.max(0, me.throwing - dt);
    const k = Math.exp(-dt * 10);
    me.offX *= k;
    me.offZ *= k;
    Object.assign(m, { x: me.x + me.offX, y: hopHeight(me, kind), z: me.z + me.offZ, yaw: me.yaw, v: me.v });
    m.flags = (m.flags & ~(F.BOOST | F.THROW)) | (me.dash > 0 ? F.BOOST : 0) | (me.throwing > 0 ? F.THROW : 0);
    net.sendInput(packPose(me, net.delay + net.rtt / 2));
  }
  const boostOf = (m) => MOWERS[m.info.look[1]].boost;
  /** BOOST on this page, before the host knows about it. */
  function go(m, rocket) {
    const kind = boostOf(m);
    if (rocket) me.rocket = true;
    if (kind.kind === 'throw') (me.throwing = kind.time), (me.dir = me.yaw);
    else startDash(me, kind);
    local.push({ type: 'boost', slot: frame.me, rocket, me: true });
  }
  /** The saw we threw flies at once and exactly from our hands, instead of a moment later from the host's copy of us. */
  function mySaw(m) {
    const theirs = frame.movers.findIndex((o) => o.kind === 'saw' && o.by === m.slot);
    if (theirs >= 0) frame.movers.splice(theirs, 1);
    if (me.throwing <= 0) return;
    const kind = boostOf(m), age = kind.time - me.throwing;
    frame.movers.push({ id: 64 + m.slot, kind: 'saw', ...sawFlight(m, me.dir, age / kind.time, kind), y: 0.3, yaw: wrap(me.dir + age * 25), state: 0, by: m.slot });
  }
  /** Grass falls under every saw we draw, before the host confirms it. */
  function mow(m, rule, t, shared) {
    const pose = { x: m.x, z: m.z, yaw: m.yaw }, from = m.last;
    m.last = pose;
    m.turn = from ? wrap(m.yaw - from.yaw) / Math.max(frame.dt, 0.001) : 0;
    if (m.mine) me.ground = 1;
    if (!from || t < 0 || frame.screen !== frame.lobby.phase && frame.screen !== 'title' || frame.screen === 'results' || m.flags & (F.STUN | F.THROW) || m.y > 0.1 || Math.hypot(pose.x - from.x, pose.z - from.z) > 3) return void (m.cutting = false);
    const seen = collect(m, t, shared, (at, onCut) => mirror.predict(rule, at, from, pose, onCut));
    if (seen.fell) m.cutAt = t;
    m.cutting = t - (m.cutAt ?? NEVER) < 0.2;
    if (m.mine) me.ground = (RULES[world.mode].ground ?? groundOf)(seen);
  }
  /** The stripe of a thrown saw. */
  function slice(o, rule, t, shared) {
    const m = frame.mowers[o.by], from = saws.get(o.id);
    saws.set(o.id, { x: o.x, z: o.z });
    if (!m || !from || t < 0) return;
    const way = Math.hypot(o.x - from.x, o.z - from.z), n = Math.min(6, Math.ceil(way / (SAW.depth * 0.7))), dir = Math.atan2(o.x - m.x, o.z - m.z);
    if (way < 5) collect(m, t, shared, (at, onCut) => { for (let k = 1; k <= n; k++) mirror.stamp(rule, at, from.x + ((o.x - from.x) * k) / n, from.z + ((o.z - from.z) * k) / n, dir, boostOf(m).stripe ?? 1.4, onCut); });
  }
  /** Runs a cut and sums it up for clippings and notes: one entry per saw and former value. */
  function collect(m, t, shared, run) {
    const cuts = {}, value = world.mode === 'garden' ? MOWN : m.value, sum = { fell: 0, tough: 0, own: 0, seen: 0 };
    run({ lawn: mirror.lawn, value, t, mode: shared.mode, m, mowers: frame.mowers }, (i, old, what) => {
      sum.seen++;
      if (!what) return void (sum.own += old === value);
      const c = (cuts[old + what * 16] ??= { slot: m.slot, x: 0, z: 0, old, count: 0, tough: what === 2 });
      c.x += mirror.lawn.x(i);
      c.z += mirror.lawn.z(i);
      c.count++;
      sum.fell += what === 1;
      sum.tough += what === 2;
    });
    for (const c of Object.values(cuts)) (c.x /= c.count), (c.z /= c.count), frame.cuts.push(c);
    return sum;
  }

  return {
    net,
    /** Call once per rendered frame. @returns {import('../protocol.js').Frame|null} null until the first state arrived */
    frame: build,
    /** Wish in world axes: +x right, +z down the screen. Length 0..1 */
    steer: (x, z) => ((me.stick.x = x), (me.stick.z = z)),
    boost() {
      const m = frame.mowers[frame.me], row = m && newest?.mowers.find((r) => r.slot === m.slot), t = Math.round(frame.t * 100) / 100;
      if (!row || !['play', 'lobby', 'countdown', 'title'].includes(frame.screen) || resting() > 0) return false;
      if (t < 0) {
        // Close enough to MOW! it becomes a rocket start.
        net.press('boost', t);
        me.early ||= t >= -BOOST.rocket;
        return true;
      }
      const rocket = t <= BOOST.rocket && !me.rocket && world.mode !== 'lobby';
      // Presses the host has not answered yet have used up a charge as well.
      const window = (net.rtt + 1000 / 15 + 60) / 1000;
      me.presses = me.presses.filter((at) => time - at < window);
      if (row.flags & F.HELD || me.dash > 0 || me.throwing > 0 || (!rocket && row.charges - me.presses.length < 1)) return false;
      net.press('boost', t);
      if (!rocket) me.presses.push(time);
      go(m, rocket ? 1 : 0);
      return true;
    },
    item: () => net.press('item'),
    honk() {
      const m = frame.mowers[frame.me];
      if (!m || time - me.honkAt < 0.25) return false;
      me.honkAt = time;
      net.press('honk');
      local.push({ type: 'honk', slot: frame.me, horn: m.info.look[4], me: true });
      return true;
    },
    /** Spectators: follow this slot. -1: the leader. */
    watch: (slot) => (watched = slot),
    act: (name, data) => net.act(name, data),
    /** Solo title screen: on until PLAY. */
    title: (on) => (title = on),
    /** For tests and the debug overlay */
    debug: () => ({ mirror, me, newest, world }),
    dispose: () => net.dispose(),
  };
}
