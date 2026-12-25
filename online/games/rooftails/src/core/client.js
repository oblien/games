// The player's side: moves the own cat at once, shows everybody else where the host has seen them, plays events when the picture reaches
// their time, and builds the one Frame that view, HUD and sound read. Own actions are shown before the host has answered. When he says
// no, or his private view disagrees after a while, the prediction is thrown away.
import { hash } from '../../../../shared/rng.js';
import { createInterpolator } from '../../../../shared/interp.js';
import { DEG, angleDelta, clamp, cm, followAngle, forward, lookDir, right, wrap, yawTo } from './math.js';
import { AWARDS, BLASTERS, CATS, GADGETS, GHOST, HIDER, KINDS, MODES, PATROL, PERKS, SAY, TAIL, TAUNT, TAUNTS, kindName, offered } from './tables.js';
import { MOVER } from './space.js';
import { createBody, moveBody, tuning } from './motor.js';
import { PITCH, cameraRig } from './rig.js';
import { furnished } from './furnish.js';
import { lockPose, lockable, pickTarget, rateFit, snapYaw } from './fit.js';
import { HIT, atNozzle, catTarget, sprayDirs, traceDrop } from './shots.js';
import { CAT_TARGET, FLAG, ROLES, packInput, unpackSnapshot } from './wire.js';

const STEP = 1 / 60;
/** Own disguise while the host has not given it a number yet */
const PENDING = 63;
const NO_LOOKS = [0, 0, 0, 0, 0, 0, 3, 63];
const IDLE = { move: { x: 0, y: 0, mag: 0 }, look: { dx: 0, dy: 0 }, taunt: -1, say: -1, turn: 0 };
/** Private news from the host is shown at once, everything else when the picture gets there */
const PRIVATE = (type) => type.startsWith('you.');
const at3 = (o, up = 0) => [cm(o.x), cm(o.y + up), cm(o.z)];
const gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

/** @param {{worlds:Record<string, any>, playable?:string[], defaultWorld:string}} o */
export function createClient({ worlds, playable = Object.keys(worlds), defaultWorld }) {
  let net = null, shared = {}, priv = null, round = null, clock = 0, rt = 0, now = 0, wantLooks = null, looksAt = 0;
  const cats = createInterpolator({ yaw: 'angle', pitch: 'linear' }, { extrapolate: 120, snap: 4 });
  const things = createInterpolator({ yaw: 'angle' }, { extrapolate: 100, snap: 3 });
  /** What really stands around in the own copy of the world, and what the last pictures showed */
  let inside = new Map(), moved = new Map(), movedAt = new Map(), drips = new Map(), vitals = new Map(), track = new Map(), queue = [], out = [], shown = [];

  // ---- the own cat -----------------------------------------------------------------------------------------------------
  const look = { yaw: 0, pitch: -0.12, zoom: 0 }, nudge = { x: 0, y: 0, z: 0 };
  let body = createBody(), prev = { x: 0, y: 0, z: 0 }, rest = 0, jumpWanted = false, role = 'yard', warp = -1, touched = -99, seat = 0;
  let form = { mover: -1, kind: -1, color: 0, locked: false }, formHold = 0, lockedAt = -99, boltUntil = 0, jamUntil = 0, slowUntil = 0, ride = false;
  let gun = { tank: 8, reloadAt: 0, next: 0, shotAt: -99, charge: 0, hold: 0 }, shots = 0, mine = {}, spent = {}, act = ['', 0], hop = null, following = -1, calmFor = 0;
  let watched = 0, danger = 0, fit = null, senseAt = 0, fitAt = 0, target = null, swatTarget = -1, bubble = null, ringAt = 0, sayAt = 0, wet = 0;

  const phase = () => shared.match?.phase ?? 'lobby';
  const live = () => phase() === 'hunt' || phase() === 'tail';
  const yard = () => phase() === 'lobby' || phase() === 'podium';
  /** Case the Place: the Patrol walks alone through a tidy world. Nothing it does leaves the device */
  const alone = () => role === 'patrol' && phase() === 'hide';
  const online = () => net && (net.phase === 'solo' || net.phase === 'live');
  const hiding = () => role === 'hider' || role === 'yard';
  const say = (type, data = {}) => out.push({ type, time: rt, ...data });
  /** Shows something now. Its echo from the host is not shown a second time */
  const show = (type, data) => {
    shown.push({ type, until: clock + 2.5 });
    say(type, data);
  };
  const echo = (type) => {
    const i = shown.findIndex((s) => s.type === type);
    if (i < 0) return false;
    shown.splice(i, 1);
    return true;
  };
  const press = (name, data) => net?.press(name, data);
  const refuse = (action, why) => say('you.no', { action, why });
  const hold = () => 600 + (net?.rtt ?? 0);

  // ---- what the host says ------------------------------------------------------------------------------------------------
  function enter() {
    const m = shared.match, world = worlds[m?.world] ? m.world : defaultWorld, open = m ? m.open.map(Boolean) : worlds[world].layout.zones.map(() => true), seed = m ? m.seed : hash('yard', world, 1);
    const key = world + ':' + seed + ':' + open.map(Number).join('');
    if (round?.key === key) return;
    round = furnished(worlds[world], seed, open);
    inside = new Map();
    moved = new Map();
    movedAt = new Map();
    drips = new Map();
    track = new Map();
    queue = queue.filter((e) => e.time > rt - 200);
    fit = target = null;
    if (warp >= 0) return;
    const y = round.world.layout.yard;
    body = createBody(y.x, round.space.floor(y.x, y.z, y.y + 0.5)?.y ?? y.y, y.z, 0);
    prev = { x: body.x, y: body.y, z: body.z };
  }
  /** Private view -> own cat. Predictions win for a moment */
  function adopt() {
    const v = priv;
    if (!v) return;
    if (v.role !== role) {
      if (v.role === 'ghost' && role === 'hider') body.vy = 0;
      role = v.role;
      formHold = 0;
      mine = {};
      spent = {};
      following = -1;
      hop = null;
      gun.hold = 0;
      look.zoom = 0;
    }
    const same = v.kind === form.kind && !!v.locked === form.locked && v.color === form.color && (v.mover === form.mover || (form.mover === PENDING && v.mover >= 0));
    if (same || clock * 1000 >= formHold) {
      if (v.locked && !form.locked) lockedAt = clock;
      form = { mover: v.mover, kind: v.kind, color: v.color, locked: !!v.locked };
      formHold = 0;
    }
    ride = !!v.ride;
    if (clock * 1000 >= gun.hold && !alone()) [gun.tank, gun.reloadAt] = [v.tank ?? gun.tank, v.reloadAt ?? 0];
    if (v.boltUntil > boltUntil) boltUntil = v.boltUntil;
    if (v.warp[0] !== warp) {
      const [n, x, y, z, yaw, turn] = v.warp, far = Math.hypot(x - body.x, y - body.y, z - body.z);
      // Small corrections glide, a teleport is a teleport.
      if (far < 1.6 && warp >= 0) for (const k of ['x', 'y', 'z']) nudge[k] += body[k] - { x, y, z }[k];
      else nudge.x = nudge.y = nudge.z = 0;
      warp = n;
      Object.assign(body, { x, y, z, vx: 0, vy: 0, vz: 0, ground: true, air: 0, flap: false, safe: [x, y, z] });
      if (form.kind >= 0 || turn) body.yaw = yaw;
      if (turn) {
        look.yaw = yaw;
        look.pitch = -0.12;
      }
      prev = { x, y, z };
      corrections.push([clock, far]);
      if (corrections.length > 50) corrections.shift();
    }
  }
  const corrections = [];
  const cool = (name) => (mine[name] && clock * 1000 < mine[name].until ? Math.max(mine[name].at, priv?.at?.[name] ?? 0) : priv?.at?.[name] ?? 0);
  const rested = (name) => now >= cool(name);
  const start = (name, seconds) => void (mine[name] = { at: now + seconds * 1000, until: clock * 1000 + hold() });
  const charges = (name) => Math.max(0, (priv?.left?.[name] ?? 0) - (spent[name] && clock * 1000 < spent[name].until ? spent[name].n : 0));
  const spend = (name, n = 1) => void (spent[name] = { n, until: clock * 1000 + hold() });
  const energy = () => {
    const l = priv?.left;
    return l ? Math.max(0, Math.min(GHOST.energy, l.energy + (now - l.energyAt) / ((phase() === 'tail' ? GHOST.tailEvery : GHOST.every) * 1000)) - (spent.energy && clock * 1000 < spent.energy.until ? spent.energy.n : 0)) : 0;
  };

  const handlers = {
    onSnapshot(data, info) {
      const s = typeof data === 'string' ? unpackSnapshot(data) : data;
      if (!s) return;
      if (info.reset) {
        cats.reset();
        things.reset();
      }
      cats.push(info.time, s.actors.map((a) => [a.seat, a]));
      things.push(info.time, s.movers.map((m) => [m.id, m]));
      vitals = new Map(s.vitals.map((v) => [v.seat, v]));
    },
    onShared(next) {
      const before = phase();
      shared = next ?? {};
      if (phase() !== before) phaseChange(before);
    },
    onPrivate(view) {
      priv = view;
    },
    onEvent(name, data, info) {
      const e = { type: name, time: data?.t ?? info?.time ?? rt, ...data };
      delete e.t;
      if (PRIVATE(name)) return void personal(e);
      if (name === 'say' && e.side === 'hider') return void queue.push({ ...e, time: rt });
      queue.push(e);
    },
    onPhase() {},
    onPlayers() {},
  };
  function phaseChange(before) {
    gun.hold = 0;
    if (phase() === 'role' || phase() === 'lobby') {
      drips.clear();
      hop = null;
      ringAt = 0;
      shown = [];
    }
    if (before === 'hide' && role === 'patrol') Object.assign(gun, { next: 0, reloadAt: 0 });
  }
  /** Only for this player: shown at once */
  function personal(e) {
    if (e.type === 'you.no') {
      const mineToo = ['become', 'lock', 'unlock', 'bolt', 'burst', 'decoy'].includes(e.action);
      if (mineToo) formHold = 0;
      delete mine[e.action];
      delete spent[e.action === 'haunt' ? 'energy' : e.action];
      if (e.action === 'fire') gun.hold = 0;
      shown = shown.filter((s) => s.type !== e.action);
    }
    if (e.type === 'you.hit') {
      wet = clock;
      if (e.bolt > now && form.kind >= 0 && form.locked) {
        form = { ...form, locked: false };
        formHold = clock * 1000 + hold();
        boltUntil = e.bolt;
        show('bolt', { m: form.mover, at: at3(body) });
      }
    }
    out.push({ ...e, time: rt });
  }

  // ---- everybody else, the furniture included ------------------------------------------------------------------------------
  function place(rows) {
    const s = round.space, hide = alone();
    for (const [id, item] of inside)
      if (hide || !rows.has(id) || id === form.mover) {
        s.take(MOVER + id);
        inside.delete(id);
        void item;
      }
    if (hide) return;
    for (const [id, m] of rows) {
      if (id === form.mover) continue;
      const i = inside.get(id);
      if (i && i[0] === m.kind && Math.abs(i[1] - m.x) + Math.abs(i[2] - m.y) + Math.abs(i[3] - m.z) + Math.abs(i[4] - m.yaw) < 0.004) continue;
      inside.set(id, [m.kind, m.x, m.y, m.z, m.yaw]);
      s.put(MOVER + id, m.kind, m.x, m.y, m.z, m.yaw);
    }
  }
  function put(id, p) {
    const q = round.props[id];
    if (!q) return;
    if (p === null) {
      moved.delete(id);
      round.space.put(id, q.kind, q.x, q.y, q.z, q.yaw);
    } else if (p === 0) {
      moved.set(id, { x: q.x, y: q.y, z: q.z, yaw: q.yaw, gone: true });
      round.space.take(id);
    } else {
      moved.set(id, { x: p[0], y: p[1], z: p[2], yaw: p[3] });
      round.space.put(id, q.kind, p[0], p[1], p[2], p[3]);
    }
    movedAt.set(id, clock);
  }
  /** Knocked over bowls and hopped lamps. The event shows the way, this keeps the result */
  function tidy() {
    const want = alone() ? {} : shared.moved ?? {}, fresh = (id) => clock - (movedAt.get(id) ?? -99) < 2;
    for (const id of [...moved.keys()]) if (!(id in want) && (alone() || !fresh(id))) put(id, null);
    for (const key in want) {
      const id = Number(key), p = want[key], q = moved.get(id);
      if (q && (p === 0 ? q.gone : !q.gone && Math.abs(q.x - p[0]) + Math.abs(q.y - p[1]) + Math.abs(q.z - p[2]) + Math.abs(q.yaw - p[3]) < 0.004)) continue;
      if ((q && fresh(id)) || queue.some((e) => e.target === id || e.p === id)) continue;
      put(id, p);
    }
  }
  /** Which thing a droplet met, to let it drip. Guilty or not makes no difference */
  function drip(e) {
    if (!e.to) return;
    e.to.forEach((p, n) => {
      const what = e.hits[n];
      if (what !== HIT.prop && what !== HIT.hider) return;
      let best = -1, near = 0.6;
      round.space.around(p[0], p[2], 0.5, (i) => {
        const d = Math.hypot(Math.max(0, Math.abs(i.x - p[0]) - i.w / 2), Math.max(0, Math.abs(i.z - p[2]) - i.d / 2)) + Math.max(0, i.y - p[1], p[1] - i.y - i.h);
        if (d < near) [best, near] = [i.id, d];
      });
      if (best >= 0) drips.set(best, rt + HIDER.drip * 1000);
    });
    if (e.target >= 0 && (e.target >= MOVER || round.props[e.target])) drips.set(e.target, rt + HIDER.drip * 1000);
  }

  /** An event whose time has come. Returns it when the player should see it */
  function play(e) {
    const own = e.s === seat && seat >= 0, myMover = e.m !== undefined && e.m >= 0 && e.m === (form.mover === PENDING ? priv?.mover : form.mover);
    switch (e.type) {
      case 'shot':
        if (own && !priv?.driven && shots >= e.q && echo('shot')) return null;
        drip(e);
        return e;
      case 'poof': {
        const pending = form.mover === PENDING && e.to === form.kind && Math.hypot(e.at[0] - body.x, e.at[2] - body.z) < 1.5;
        return (myMover || pending) && echo('poof') ? null : e;
      }
      case 'settle': case 'bolt':
        return myMover && echo(e.type) ? null : e;
      case 'burst': case 'stomp':
        if (own && echo(e.type)) return null;
        if (e.type === 'stomp') cue(e);
        return e;
      case 'hairball':
        if (e.who?.includes(seat) && role !== 'hider') {
          jamUntil = now + HIDER.hairball.jam * 1000;
          slowUntil = now + HIDER.hairball.slowFor * 1000;
        }
        return (own || myMover) && echo('hairball') ? null : e;
      case 'taunt':
        return !e.auto && myMover && echo('taunt') ? null : !e.auto && e.m < 0 && echo('taunt') ? null : e;
      case 'haunt':
        if (e.how === 'hop' && e.p !== undefined && !alone()) put(e.p, e.to);
        return echo('haunt:' + e.p + e.how) ? null : e;
      case 'swat':
        if (e.target < MOVER && !alone()) put(e.target, e.to);
        return e;
      case 'say':
        return own && !e.mark && echo('say') ? null : e;
      case 'soaked':
        return e;
      case 'ring':
        ringAt = e.p > 0 ? rt : 0;
        return e;
      case 'phase':
        return e;
      default:
        return e;
    }
  }
  /** Somebody stamps his foot: every loose thing around him jumps. So should you. */
  function cue(e) {
    if (role !== 'hider' || form.kind < 0) return;
    const S = PATROL.stomp, d = Math.hypot(e.at[0] - body.x, e.at[2] - body.z);
    if (d > e.reach + 0.1 || Math.abs(e.at[1] - body.y) > S.height) return;
    hop = { id: e.id, moment: e.when + (S.delay + S.perMetre * d) * 1000, seconds: S.delay + S.perMetre * d };
  }
  function news() {
    // The own shot is judged as soon as the answer is here, everything else waits for the picture.
    const ready = [];
    queue = queue.filter((e) => {
      if (e.type === 'shot' && e.s === seat && !priv?.driven && shown.some((s) => s.type === 'shot') && e.q <= shots) {
        echo('shot');
        drip(e);
        ready.push({ type: 'verdict', time: rt, q: e.q, hits: e.hits, to: e.to, target: e.target, back: e.back, soak: e.soak, b: e.b });
        return false;
      }
      if ((e.type === 'swat' && e.s === seat) || (e.type === 'haunt' && role === 'ghost' && shown.some((s) => s.type === 'haunt!' + e.p)) || (e.type === 'poof' && e.m === priv?.mover)) {
        const v = play(e);
        if (v) ready.push(v);
        return false;
      }
      if (e.time > rt) return true;
      const v = play(e);
      if (v && !(alone() && !['phase', 'world', 'say'].includes(v.type))) ready.push(v);
      return false;
    });
    ready.sort((a, b) => a.time - b.time);
    return ready;
  }

  // ---- the player acts ---------------------------------------------------------------------------------------------------
  const rigOf = (portrait, zoom = look.zoom) => cameraRig({ role: role === 'patrol' ? 'patrol' : role === 'ghost' || role === 'watch' ? 'ghost' : 'hider', kind: form.kind, locked: form.locked, x: body.x + nudge.x, y: body.y + nudge.y, z: body.z + nudge.z, zoom, portrait, mover: form.mover >= 0 ? MOVER + form.mover : -1 }, look.yaw, look.pitch, round.space);
  const colorOf = (id, rows) => (id >= MOVER ? rows.get(id - MOVER)?.color : round.props[id]?.color) ?? 0;

  function aimAt(aim) {
    target = null;
    if (!round || role === 'patrol' || role === 'watch' || !['lobby', 'podium', 'hide', 'hunt', 'tail'].includes(phase())) return;
    const ghost = role === 'ghost', mover = form.mover >= 0 ? MOVER + form.mover : undefined, reach = ghost ? GHOST.reach : HIDER.become.reach;
    if (ghost && !live()) return;
    const p = pickTarget(round.space, aim, body, reach, { skip: mover, cone: ghost ? 0.2 : 0.26 });
    if (!p) return;
    const i = p.item, kind = i.ref.index;
    let why = p.near ? '' : 'far';
    if (!why && hiding() && live()) why = now - (priv?.hits ?? 0) < HIDER.become.afterHit * 1000 ? 'busy' : charges('become') < 1 ? 'charges' : '';
    if (!why && ghost && (i.id >= MOVER || friendNear(i))) why = 'friend';
    if (!why && ghost && energy() < 1) why = 'energy';
    target = { kind, name: kindName(kind, round.world.id), id: i.id, mover: i.id >= MOVER, x: i.x, y: i.y, z: i.z, ok: !why, why };
  }
  const friendNear = (i) => {
    for (const id of Object.keys(priv?.crew ?? {})) {
      const m = things.latest(Number(id));
      if (m && gap(m, i) < GHOST.clear) return true;
    }
    return false;
  };
  /** Something small to knock over, or a cat without furniture */
  function swatAt(rows, actors) {
    swatTarget = -1;
    if (!(role === 'patrol' ? live() || alone() : hiding() && form.kind < 0 && !['role', 'reveal', 'score'].includes(phase()))) return;
    const S = PATROL.swat, [fx, fz] = forward(look.yaw);
    let near = S.reach + 0.35;
    if (role !== 'hider' && !alone())
      for (const [id, a] of actors) {
        const d = gap(a, body);
        if (id === seat || a.form === 'patrol' || a.form === 'ghost' || d >= near || Math.abs(a.y - body.y) > 1 || ((a.x - body.x) * fx + (a.z - body.z) * fz) / (d || 1) < 0.35) continue;
        [near, swatTarget] = [d, MOVER + CAT_TARGET + id];
      }
    if (swatTarget >= 0) return;
    round.space.around(body.x, body.z, S.reach + 0.35, (i) => {
      const d = gap(i, body);
      if (KINDS[i.ref.index].cls !== 'tiny' || d >= near || Math.abs(i.y - body.y) > 1.1 || (d > 0.25 && ((i.x - body.x) * fx + (i.z - body.z) * fz) / d < 0.35)) return;
      [near, swatTarget] = [d, i.id];
    });
  }
  /** On touch screens the crosshair leans a little towards the closest loose thing, no matter what it is */
  function lean(o, yaw, pitch, actors) {
    const A = PATROL.assist, [dx, dy, dz] = lookDir(yaw, pitch);
    let best = null, least = Math.cos(A.degrees * DEG);
    const test = (x, y, z) => {
      const vx = x - o.x, vy = y - o.y, vz = z - o.z, d = Math.hypot(vx, vy, vz);
      if (d < 0.6 || d > A.reach) return;
      const c = (vx * dx + vy * dy + vz * dz) / d;
      if (c > least && round.space.sees(o.x, o.y, o.z, x, y, z)) [best, least] = [[x, y, z], c];
    };
    round.space.around(body.x, body.z, A.reach, (i) => test(i.x, i.y + i.h * 0.55, i.z));
    for (const [id, a] of actors) if (id !== seat && a.form !== 'ghost' && a.form !== 'patrol') test(a.x, a.y + 0.24, a.z);
    return best ? [yawTo(best[0] - o.x, best[2] - o.z), Math.atan2(best[1] - o.y, Math.hypot(best[0] - o.x, best[2] - o.z))] : [yaw, pitch];
  }
  function shoot(charge, touch, rows, actors, portrait) {
    const b = BLASTERS[role === 'yard' ? 0 : priv?.blaster ?? 0], q = ++shots, o = rigOf(portrait).aim;
    let { yaw, pitch } = look;
    if (touch && role === 'patrol') [yaw, pitch] = lean(o, yaw, pitch, actors);
    yaw = wrap(yaw);
    gun.next = now + b.every * 1000;
    gun.tank--;
    gun.shotAt = clock;
    gun.hold = clock * 1000 + 900 + (net?.rtt ?? 0);
    gun.charge = 0;
    if (gun.tank < 1) refill(b);
    const skip = new Set(atNozzle(round.space, o, b.radius)), targets = [], to = [], hits = [];
    if (form.mover >= 0) skip.add(MOVER + form.mover);
    if (!alone()) for (const [id, a] of actors) if (id !== seat && a.form !== 'ghost') targets.push(catTarget(a.form === 'patrol' ? 'patrol' : 'cat', id, a.x, a.y, a.z));
    let first = -1;
    for (const dir of sprayDirs(b, seat, q, yaw, pitch)) {
      const h = traceDrop(round.space, o, dir, b, targets, skip);
      to.push([cm(h.x), cm(h.y), cm(h.z)]);
      // A guess that never says more than the eye can see: every piece of furniture counts as furniture.
      hits.push(HIT[h.what === 'cat' ? 'none' : h.what]);
      if (first < 0 && h.id >= 0 && h.what === 'prop') first = h.id;
    }
    const [rx, rz] = right(yaw), [fx, fz] = forward(yaw), e = { s: seat, q, b: BLASTERS.indexOf(b), from: [cm(body.x + fx * 0.32 + rx * 0.14), cm(body.y + (role === 'patrol' ? 0.44 : 0.3)), cm(body.z + fz * 0.32 + rz * 0.14)], to, hits, target: first, back: 0, soak: 0, c: charge, sure: 0 };
    if (alone()) {
      drip(e);
      return say('shot', e);
    }
    show('shot', e);
    press('fire', { q, x: cm(o.x), y: cm(o.y), z: cm(o.z), yaw: Math.round(yaw * 1e4) / 1e4, pitch: Math.round(pitch * 1e4) / 1e4, seen: Math.round(rt), ...(b.charge ? { charge: Math.round(charge * 100) / 100 } : {}) });
  }
  function refill(b) {
    gun.reloadAt = now + b.reload * 1000 * (phase() === 'tail' ? TAIL.reload : 1) * (priv?.mods?.reload ?? 1);
    gun.hold = Math.max(gun.hold, clock * 1000 + hold());
  }
  const tankMax = () => BLASTERS[role === 'yard' ? 0 : priv?.blaster ?? 0].tank + (priv?.mods?.tank ?? 0);

  function water(c, dt, rows, actors, portrait) {
    const b = BLASTERS[role === 'yard' ? 0 : priv?.blaster ?? 0], squirts = role === 'yard';
    if (gun.reloadAt && now >= gun.reloadAt) {
      gun.reloadAt = 0;
      gun.tank = tankMax();
    }
    if (!(role === 'patrol' ? live() || alone() : squirts)) return;
    const dry = (priv?.soakedUntil ?? 0) > now || now < jamUntil, ready = !dry && !gun.reloadAt && gun.tank >= 1 && now >= gun.next;
    if (role === 'patrol' && c.reload && !gun.reloadAt && gun.tank < tankMax() && !dry) {
      refill(b);
      if (!alone()) press('reload');
    }
    if (squirts) return void (c.stomp && ready && shoot(1, c.touch, rows, actors, portrait));
    if (b.charge) {
      if (dry || gun.reloadAt || gun.tank < 1) return void (gun.charge = 0);
      if (c.mainHeld && now >= gun.next) gun.charge = Math.min(1, gun.charge + dt / b.charge);
      if ((c.mainUp || !c.mainHeld) && gun.charge > 0) shoot(Math.max(0.02, gun.charge), c.touch, rows, actors, portrait);
      return;
    }
    if ((c.mainHeld || c.main) && ready) shoot(1, c.touch, rows, actors, portrait);
  }

  function tools(c, rows) {
    const skip = form.mover >= 0 ? MOVER + form.mover : undefined, inPlay = yard() || phase() === 'hide' || live();
    if (hiding() && inPlay) {
      if (c.main && target) {
        if (!target.ok) refuse('become', target.why);
        else become(rows);
      }
      if (form.kind >= 0) {
        // Turning while locked sets you free, otherwise a locked thing would swing around like a door.
        if (c.turn) {
          if (form.locked && Math.abs(c.turn) > 0.001) free(false);
          body.yaw = wrap(body.yaw + c.turn);
        }
        if (c.lock) form.locked ? free(false) : lock(skip);
        if (c.decoy) {
          if (charges('decoy') < 1 && role === 'hider') refuse('decoy', 'charges');
          else {
            spend('decoy');
            press('decoy');
          }
        }
      }
      if (c.hairball && rested('hairball')) {
        start('hairball', HIDER.hairball.every);
        press('hairball', { yaw: cm(wrap(look.yaw)) });
        if (form.kind < 0) act = ['gag', clock + 0.6];
        show('hairball', { s: form.kind < 0 ? seat : -1, m: form.mover === PENDING ? -1 : form.mover, at: at3(body, 0.3), yaw: cm(wrap(look.yaw)), who: [] });
      }
      if (c.taunt >= 0 && TAUNTS[c.taunt]) taunt(c.taunt);
    }
    if (role === 'patrol' && (live() || alone()) && c.stomp && !((priv?.soakedUntil ?? 0) > now)) {
      if (alone() ? clock > calmFor : rested('stomp')) {
        act = ['stomp', clock + 0.6];
        const S = PATROL.stomp, e = { s: seat, at: at3(body), id: -shots - 1, when: Math.round(rt), reach: S.reach + (priv?.mods?.stompReach ?? 0) };
        if (alone()) {
          calmFor = clock + 1.6;
          say('stomp', e);
        } else {
          start('stomp', S.every + (priv?.mods?.stompEvery ?? 0));
          show('stomp', e);
          press('stomp');
        }
      } else refuse('stomp', 'wait');
    }
    if (c.swat && (role === 'patrol' || (hiding() && form.kind < 0)) && rested('swat') && !((priv?.soakedUntil ?? 0) > now)) {
      act = ['swat', clock + PATROL.swat.seconds];
      start('swat', PATROL.swat.seconds);
      if (swatTarget >= 0 && !alone()) press('swat', { target: swatTarget });
    }
    if (c.gadget && role === 'patrol' && live() && charges('gadget') > 0 && rested('gadget')) {
      spend('gadget');
      start('gadget', GADGETS[priv?.gadget ?? 0].every);
      press('gadget', { yaw: cm(wrap(look.yaw)), pitch: cm(look.pitch) });
    }
    if (role === 'ghost' && live()) {
      const how = c.main ? 'twitch' : c.hop ? 'hop' : c.whistle ? 'whistle' : '';
      if (how && target) {
        if (!target.ok) refuse('haunt', target.why);
        else if (energy() + 0.02 < GHOST[how]) refuse('haunt', 'energy');
        else haunt(how);
      }
    }
    if (c.say >= 0 && clock > sayAt) {
      const side = role === 'patrol' ? 'patrol' : 'hider';
      sayAt = clock + 1.2;
      bubble = [SAY[side][c.say] ?? '', clock + 2.6];
      show('say', { s: seat, n: c.say, side });
      press('say', { n: c.say });
    }
  }
  function become(rows) {
    const t = target, from = form.kind;
    form = { mover: form.mover >= 0 ? form.mover : PENDING, kind: t.kind, color: colorOf(t.id, rows), locked: false };
    formHold = clock * 1000 + hold();
    body.yaw = round.space.props.get(t.id)?.yaw ?? body.yaw;
    body.flap = false;
    if (live()) spend('become');
    show('poof', { m: form.mover, at: at3(body), from, to: t.kind });
    press('become', { target: t.id });
    fit = null;
  }
  function lock(skip) {
    const yaw = snapYaw(round.space, form.kind, body.x, body.y, body.z, body.yaw, skip), spot = lockPose(round.space, form.kind, body.x, body.y, body.z, yaw, skip);
    if (!spot) return refuse('lock', lockable(round.space, form.kind, body.x, body.y, body.z, yaw, skip) || 'prop');
    for (const k of ['x', 'y', 'z']) nudge[k] += body[k] - spot[k];
    Object.assign(body, { x: spot.x, y: spot.y, z: spot.z, yaw: spot.yaw, vx: 0, vy: 0, vz: 0, ground: true });
    prev = { x: body.x, y: body.y, z: body.z };
    form = { ...form, locked: true };
    formHold = clock * 1000 + hold();
    lockedAt = clock;
    fitAt = 0;
    show('settle', { m: form.mover, at: at3(body) });
    press('lock', { x: spot.x, y: spot.y, z: spot.z, yaw: wrap(spot.yaw) });
  }
  /** Leave the spot: with a jump at the start when Bolt is ready, quietly otherwise */
  function free(fast) {
    form = { ...form, locked: false };
    formHold = clock * 1000 + hold();
    if (fast && rested('bolt')) {
      start('bolt', HIDER.bolt.every);
      boltUntil = now + HIDER.bolt.seconds * 1000;
      show('bolt', { m: form.mover, at: at3(body) });
      press('bolt');
    } else press('unlock');
  }
  function taunt(n) {
    if (!rested('taunt')) return;
    const data = { n };
    if (offered(PERKS).some((p) => p.id === 'voice' && PERKS.indexOf(p) === priv?.perk)) {
      const [dx, , dz] = lookDir(look.yaw, 0);
      Object.assign(data, { x: cm(body.x + dx * 7), y: cm(body.y), z: cm(body.z + dz * 7) });
    }
    start('taunt', TAUNTS[n].seconds + TAUNT.rest);
    press('taunt', data);
    show('taunt', { at: data.x === undefined ? at3(body, 0.3) : [data.x, data.y, data.z], n, auto: 0, m: data.x === undefined ? form.mover : -1 });
  }
  function haunt(how) {
    const t = target, i = round.space.props.get(t.id);
    spend('energy', GHOST[how]);
    press('haunt', { target: t.id, how });
    // The place where a hopping thing lands is the host's decision, so that one waits for him.
    shown.push({ type: 'haunt!' + t.id, until: clock + 1.5 });
    if (how === 'hop') return;
    shown.push({ type: 'haunt:' + t.id + how, until: clock + 2.5 });
    say('haunt', { p: t.id, how, n: wantLooks?.[6] ?? priv?.taunt ?? 3, to: [i.x, i.y, i.z, i.yaw] });
  }
  /** Jump means many things, the best one wins */
  function leap(c) {
    if (!c.jump && !c.hop) return false;
    if (hop && role === 'hider' && form.kind >= 0) {
      const e = rt - hop.moment;
      if (e > -450 && e < 400) {
        press('hop', { id: hop.id, e: Math.round(e) });
        act = ['hop', clock + PATROL.stomp.hop];
        hop = null;
        return false;
      }
    }
    if (!c.jump) return false;
    if (form.kind >= 0 && form.locked) {
      free(true);
      return false;
    }
    if (form.kind >= 0 && !body.ground && body.air > 0.12 && rested('burst')) {
      const kind = form.kind, m = form.mover === PENDING ? priv?.mover ?? -1 : form.mover, dry = me().dry >= HIDER.burst.dry || role === 'yard';
      form = { mover: -1, kind: -1, color: 0, locked: false };
      formHold = clock * 1000 + hold();
      start('burst', HIDER.burst.every);
      body.vy = dry ? HIDER.burst.up : 1;
      body.flap = dry;
      body.glide = HIDER.burst.glide;
      body.air = 0.2;
      show('burst', { s: seat, m, at: at3(body), kind });
      press('burst');
      return false;
    }
    return true;
  }
  const me = () => ({ dry: role === 'yard' ? 1 : vitals.get(seat)?.dry ?? 1, nerve: vitals.get(seat)?.nerve ?? 0 });

  // ---- moving --------------------------------------------------------------------------------------------------------------
  const frozen = () => !online() || ['role', 'reveal', 'score'].includes(phase()) || role === 'watch' || (priv?.soakedUntil ?? 0) > now || (shared.match?.stopped >= 0 && role === 'watch');
  function wish(c) {
    const [fx, fz] = forward(look.yaw), m = c.move;
    return [-fz * m.x - fx * m.y, fx * m.x - fz * m.y];
  }
  function walk(dt, c, actors, rows) {
    for (const k of ['x', 'y', 'z']) nudge[k] *= Math.exp(-14 * dt);
    if (priv?.driven) {
      // A bot has taken the paws while nobody was there. Follow it, the first touch takes over again.
      const a = cats.latest(seat);
      if (a) {
        for (const k of ['x', 'y', 'z']) body[k] += (a[k] - body[k]) * (1 - Math.exp(-12 * dt));
        if (clock - touched > 2) look.yaw = followAngle(look.yaw, a.yaw, 4, dt);
        body.yaw = a.yaw;
        prev = { x: body.x, y: body.y, z: body.z };
      }
      return;
    }
    const jump = leap(c);
    if (role === 'ghost') return void fly(dt, c, actors, rows);
    if (frozen()) {
      body.vx = body.vz = 0;
      prev = { x: body.x, y: body.y, z: body.z };
      rest = 0;
      return;
    }
    if (form.kind >= 0 && form.locked) {
      const own = ride && things.sample(rt).get(form.mover);
      if (own) Object.assign(body, { x: own.x, y: own.y, z: own.z, yaw: own.yaw });
      body.vx = body.vy = body.vz = 0;
      prev = { x: body.x, y: body.y, z: body.z };
      rest = 0;
      return;
    }
    if (jump) jumpWanted = true;
    const [wx, wz] = wish(c), fast = priv?.fast ? TAIL.speed : 1, t = tuning(role === 'patrol' ? 'patrol' : 'hider', form.kind, fast * (now < slowUntil ? HIDER.hairball.slow : 1) * (form.kind >= 0 && now < boltUntil ? HIDER.bolt.boost : 1));
    if (role === 'patrol' && clock - gun.shotAt < PATROL.firing.seconds) t.run = t.walk = Math.min(t.run, PATROL.firing.speed);
    if (me().dry < HIDER.burst.dry) t.wings = false;
    if (form.mover >= 0) t.skip = MOVER + form.mover;
    rest = Math.min(rest + dt, 0.3);
    while (rest >= STEP) {
      rest -= STEP;
      prev = { x: body.x, y: body.y, z: body.z };
      const r = moveBody(body, { x: wx, z: wz, run: c.run, jump: jumpWanted, hold: c.jumpHeld }, STEP, round.space, t), zone = round.space.zoneAt(body.x, body.z);
      jumpWanted = false;
      if (zone >= 0 && !round.open[zone]) {
        [body.x, body.z] = [prev.x, prev.z];
        body.vx = body.vz = 0;
      }
      if (r.fell) prev = { x: body.x, y: body.y, z: body.z };
    }
    if (role === 'patrol') body.yaw = look.yaw;
    else if (form.kind < 0 && Math.hypot(body.vx, body.vz) > 0.3) body.yaw = followAngle(body.yaw, yawTo(body.vx, body.vz), 14, dt);
  }
  function fly(dt, c, actors, rows) {
    if (now < (priv?.at?.ghost ?? 0) || ['reveal', 'score'].includes(phase())) return;
    const m = c.move, [x0, z0, x1, z1] = round.world.layout.bounds;
    if (c.follow) {
      const list = [...[...actors].filter(([id, a]) => a.form === 'patrol' && id !== seat).map(([id]) => id), ...Object.keys(priv?.crew ?? {}).map((id) => 100 + Number(id))];
      following = list.length ? list[(list.indexOf(following) + 1) % list.length] : -1;
    }
    if (m.mag > 0.3 || c.jumpHeld) following = -1;
    const at = following >= 100 ? rows.get(following - 100) : actors.get(following);
    if (following >= 0 && at) {
      const [dx, dy, dz] = lookDir(look.yaw, Math.min(0, look.pitch)), k = 1 - Math.exp(-6 * dt);
      body.x += (at.x - dx * 1.5 - body.x) * k;
      body.y += (at.y + 0.75 - dy * 1.2 - body.y) * k;
      body.z += (at.z - dz * 1.5 - body.z) * k;
      body.yaw = followAngle(body.yaw, look.yaw, 8, dt);
    } else {
      const [wx, wz] = wish(c), dy = lookDir(look.yaw, look.pitch)[1], v = CATS.ghost.run, k = 1 - Math.exp(-9 * dt);
      body.vx += (wx * v - body.vx) * k;
      body.vz += (wz * v - body.vz) * k;
      body.vy += ((-m.y * dy + (c.jumpHeld ? 0.7 : 0)) * v - body.vy) * k;
      body.x += body.vx * dt;
      body.y += body.vy * dt;
      body.z += body.vz * dt;
      if (m.mag > 0.1) body.yaw = followAngle(body.yaw, yawTo(wx, wz), 10, dt);
    }
    body.x = clamp(body.x, x0, x1);
    body.z = clamp(body.z, z0, z1);
    const ground = round.space.floor(body.x, body.z, body.y + 0.6)?.y ?? -1;
    body.y = clamp(body.y, ground + 0.15, 9);
    body.ground = false;
    prev = { x: body.x, y: body.y, z: body.z };
  }

  // ---- one picture -----------------------------------------------------------------------------------------------------------
  function sense(actors, dt) {
    if (clock < senseAt) return;
    senseAt = clock + 0.1;
    let look2 = 0, near = 0;
    if (role === 'hider' && live())
      for (const [id, a] of actors) {
        if (id === seat || a.form !== 'patrol') continue;
        const d = gap(a, body);
        if (d > 16 || Math.abs(a.y - body.y) > 3) continue;
        near = Math.max(near, clamp(1 - (d - 1) / 6, 0, 1));
        const off = Math.abs(angleDelta(a.yaw, yawTo(body.x - a.x, body.z - a.z)));
        if (off < 24 * DEG && round.space.sees(a.x, a.y + 0.7, a.z, body.x, body.y + (form.kind >= 0 ? KINDS[form.kind].h / 2 : 0.25), body.z)) look2 = Math.max(look2, clamp(1.35 - off / (18 * DEG), 0, 1) * clamp(1.4 - d / 14, 0.3, 1));
      }
    watched += (look2 - watched) * 0.45;
    danger += (near - danger) * 0.4;
    if (watched < 0.02) watched = 0;
    if (danger < 0.02) danger = 0;
    void dt;
  }
  function rate() {
    if (!hiding() || form.kind < 0 || (form.locked && clock - lockedAt > 1.4)) return void (fit = null);
    if (clock < fitAt) return;
    fitAt = clock + 0.14;
    const skip = form.mover >= 0 ? MOVER + form.mover : undefined, yaw = form.locked ? body.yaw : snapYaw(round.space, form.kind, body.x, body.y, body.z, body.yaw, skip);
    fit = rateFit(round.space, form.kind, body.x, body.y, body.z, yaw, { skip });
  }
  /** Speed of things that only have positions */
  function speedOf(key, o, dt) {
    const t = track.get(key);
    if (!t) {
      track.set(key, { x: o.x, z: o.z, v: 0, seen: clock });
      return 0;
    }
    if (dt > 0) t.v += (Math.min(12, Math.hypot(o.x - t.x, o.z - t.z) / dt) - t.v) * (1 - Math.exp(-14 * dt));
    [t.x, t.z, t.seen] = [o.x, o.z, clock];
    return t.v < 0.05 ? 0 : t.v;
  }
  const tool = (show, wait = 0, of = 1, left = 0, max = 0, ready = true) => ({ show, wait: Math.max(0, wait), of, left, max, ready: ready && wait <= 0 && (max === 0 || left > 0) });
  function toolbox() {
    const wait = (name) => (cool(name) - now) / 1000, hider = role === 'hider' && (phase() === 'hide' || live()), warm = role === 'yard', dressed = form.kind >= 0, patrol = role === 'patrol' && (live() || alone()), ghost = role === 'ghost' && live(), n = energy(), max = PERKS[priv?.perk]?.charges && offered(PERKS).includes(PERKS[priv.perk]) ? PERKS[priv.perk].charges : HIDER.become.charges, soaked = (priv?.soakedUntil ?? 0) > now;
    const g = GADGETS[priv?.gadget ?? 0], haunts = (how) => tool(ghost, Math.max(0, GHOST[how] - n) * (phase() === 'tail' ? GHOST.tailEvery : GHOST.every), GHOST[how] * GHOST.every, 0, 0, !!target?.ok), swaps = charges('become');
    return {
      become: tool(hider || warm, live() && swaps < 1 ? wait('become') : 0, HIDER.become.every, live() ? swaps : 0, live() && role === 'hider' ? max : 0),
      bolt: tool((hider || warm) && dressed, wait('bolt'), HIDER.bolt.every),
      burst: tool((hider || warm) && dressed, wait('burst'), HIDER.burst.every),
      decoy: tool((hider || warm) && dressed, 0, 1, role === 'yard' ? 0 : charges('decoy'), role === 'yard' ? 0 : Math.max(HIDER.decoy.count, priv?.left?.decoy ?? 0)),
      hairball: tool(hider || warm, wait('hairball'), HIDER.hairball.every),
      taunt: tool(hider || warm, wait('taunt'), TAUNTS[wantLooks?.[6] ?? priv?.taunt ?? 3].seconds + TAUNT.rest),
      fire: tool(patrol, (gun.next - now) / 1000, BLASTERS[priv?.blaster ?? 0].every, 0, 0, gun.tank >= 1 && !soaked),
      stomp: tool(patrol || warm, warm ? 0 : wait('stomp'), PATROL.stomp.every, 0, 0, !soaked),
      gadget: tool(patrol && offered(GADGETS).includes(g), wait('gadget'), g.every, charges('gadget'), Math.max(g.charges, priv?.left?.gadget ?? 0), !soaked && live()),
      swat: tool(swatTarget >= 0, wait('swat'), PATROL.swat.seconds),
      twitch: haunts('twitch'), hop: haunts('hop'), whistle: haunts('whistle'),
    };
  }
  function poseOf(c, speed) {
    if ((priv?.soakedUntil ?? 0) > now) return 'soaked';
    if (clock < act[1] && act[0] !== 'hop') return act[0];
    if (role === 'ghost') return speed > 0.6 ? 'run' : 'idle';
    if (body.flap) return 'glide';
    if (!body.ground) return body.vy > 0 ? 'jump' : 'fall';
    if (speed > 0.3) return speed > CATS.hider.walk * 0.85 + 0.6 ? 'run' : 'walk';
    if (role === 'patrol' && gun.reloadAt) return 'reload';
    if (role === 'patrol' && (c.zoom || c.mainHeld || clock - gun.shotAt < 0.6)) return 'aim';
    return yard() && clock - touched > 9 ? 'sit' : 'idle';
  }

  function update(dt, controls, { portrait = false } = {}) {
    dt = clamp(dt || 0, 0, 0.25);
    const c = controls ? { ...IDLE, ...controls, move: controls.move ?? IDLE.move, look: controls.look ?? IDLE.look } : IDLE;
    clock += dt;
    seat = net?.me?.index ?? 0;
    now = net ? net.time() : clock * 1000;
    const target0 = now - (net?.delay ?? 0);
    rt = Math.abs(target0 - rt) > 1500 ? target0 : Math.max(rt, target0);
    shown = shown.filter((s) => s.until > clock);
    enter();
    adopt();
    enter();
    const actors = cats.sample(rt), rows = things.sample(rt);
    place(rows);
    tidy();
    if (c.move.mag > 0.05 || c.look.dx || c.look.dy || c.jump || c.main || c.mainHeld || c.lock || c.stomp || c.zoom || c.turn || c.hop || c.follow) touched = clock;
    look.yaw = wrap(look.yaw - (c.look.dx || 0));
    look.pitch = clamp(look.pitch - (c.look.dy || 0), PITCH[0], PITCH[1]);
    look.zoom = clamp(look.zoom + (c.zoom && role === 'patrol' ? dt : -dt) / 0.15, 0, 1);

    const heard = news();
    if (hop && rt - hop.moment > 420) hop = null;
    aimAt(rigOf(portrait).aim);
    swatAt(rows, actors);
    if (online() && !priv?.driven) {
      tools(c, rows);
      water(c, dt, rows, actors, portrait);
    }
    walk(dt, c, actors, rows);
    sense(actors, dt);
    rate();

    if (online() && priv && warp >= 0 && role !== 'watch') {
      const speed = Math.hypot(body.vx, body.vz);
      const flags = (c.run ? FLAG.run : 0) | (body.ground ? FLAG.ground : 0) | (body.flap ? FLAG.glide : 0) | (look.zoom > 0.5 ? FLAG.zoom : 0) | (form.locked ? FLAG.locked : 0) | (speed > 0.25 ? FLAG.moving : 0) | (role === 'patrol' && (c.mainHeld || clock - gun.shotAt < 0.6) ? FLAG.aim : 0) | (clock - touched < 1 ? FLAG.awake : 0);
      net.sendInput(packInput({ warp, x: body.x, y: body.y, z: body.z, yaw: wrap(body.yaw), lookYaw: wrap(look.yaw), lookPitch: look.pitch, flags, seen: Math.max(0, rt) }));
      if (wantLooks && clock > looksAt && String(shared.looks?.[seat]) !== String(wantLooks)) {
        looksAt = clock + 4;
        press('looks', { looks: wantLooks });
      }
    }
    return frameOf(dt, c, heard, actors, rows, portrait);
  }

  function frameOf(dt, c, heard, actors, rows, portrait) {
    const m = shared.match, k = rest / STEP, px = body.x * k + prev.x * (1 - k) + nudge.x, py = body.y * k + prev.y * (1 - k) + nudge.y, pz = body.z * k + prev.z * (1 - k) + nudge.z;
    const rig = cameraRig({ role: role === 'patrol' ? 'patrol' : role === 'ghost' || role === 'watch' ? 'ghost' : 'hider', kind: form.kind, locked: form.locked, x: px, y: py, z: pz, zoom: look.zoom, portrait, mover: form.mover >= 0 ? MOVER + form.mover : -1 }, look.yaw, look.pitch, round.space);
    const hideAll = alone(), patrol = role === 'patrol', people = net?.players ?? [], seats = seatViews(people), nameOf = new Map(seats.map((s) => [s.seat, s.name])), looks = (id) => shared.looks?.[id] ?? NO_LOOKS;
    const speed = role === 'ghost' ? Math.hypot(body.vx, body.vy, body.vz) : Math.hypot(body.vx, body.vz), list = [], movers = [];
    if (form.kind < 0 && role !== 'watch') list.push({ seat, me: true, form: patrol ? 'patrol' : role === 'ghost' ? 'ghost' : 'cat', x: px, y: py, z: pz, yaw: body.yaw, pitch: look.pitch, speed, pose: poseOf(c, speed), wet: (priv?.soakedUntil ?? 0) > now || clock - wet < 3, tank: gun.tank, blaster: priv?.blaster ?? 0, looks: looks(seat), name: null, alpha: 1 });
    if (!hideAll)
      for (const [id, a] of actors) {
        if (id === seat || (patrol && a.form === 'ghost')) continue;
        const hidden = patrol && a.form === 'cat';
        list.push({ seat: id, me: false, form: a.form === 'yard' ? 'cat' : a.form, x: a.x, y: a.y, z: a.z, yaw: a.yaw, pitch: a.pitch, speed: speedOf(id, a, dt), pose: a.pose, wet: a.wet, tank: a.tank, blaster: a.blaster, looks: looks(id), name: hidden ? null : nameOf.get(id) ?? null, alpha: a.form === 'ghost' ? clamp((Math.hypot(a.x - rig.camera.x, a.y - rig.camera.y, a.z - rig.camera.z) - 0.4) / 0.9, 0, 1) : 1 });
      }
    if (!hideAll) {
      const fresh = form.mover === PENDING;
      for (const [id, a] of rows) {
        if (id === form.mover || (fresh && a.kind === form.kind && Math.hypot(a.x - body.x, a.z - body.z) < 0.8 && !track.has('m' + id))) continue;
        movers.push({ id, kind: a.kind, color: a.color, x: a.x, y: a.y, z: a.z, yaw: a.yaw, act: a.act, speed: speedOf('m' + id, a, dt), me: false });
        if (a.wet && !drips.has(MOVER + id)) drips.set(MOVER + id, rt + 500);
      }
    }
    if (form.kind >= 0) movers.push({ id: form.mover, kind: form.kind, color: form.color, x: px, y: py, z: pz, yaw: body.yaw, act: clock < act[1] && act[0] === 'hop' ? 'hop' : form.locked ? 'still' : !body.ground ? 'air' : speed > 0.25 ? (c.run || now < boltUntil ? 'run' : 'walk') : Math.abs(c.turn || 0) > 0 ? 'turn' : 'still', speed: form.locked ? 0 : speed, me: true });
    for (const [id, until] of drips) if (until < rt) drips.delete(id);
    if (track.size > 90) for (const [id, t] of track) if (clock - t.seen > 5) track.delete(id);
    const crew = new Map();
    if (!patrol) for (const [id, s] of Object.entries(priv?.crew ?? {})) crew.set(Number(id), s);
    const events = [...heard, ...out], left = m?.stopped >= 0 && live() ? m.stopped / 1000 : m?.endsAt ? Math.max(0, (m.endsAt - now) / 1000) : 0, b = BLASTERS[role === 'yard' ? 0 : priv?.blaster ?? 0], v = me();
    out = [];
    return {
      dt, clock, time: rt, round,
      match: {
        phase: phase(), world: round.world.id, mode: m?.mode ?? 'classic', round: m?.round ?? 0, rounds: m?.rounds ?? 0, left, total: m?.total ?? 0, open: round.open, hiders: m?.dry ?? 0, hidersMax: m?.of ?? 0,
        tail: m?.tail ? { ...m.tail, ring: ringAt ? clamp((rt - ringAt) / (TAIL.ring * 1000), 0.01, 1) : 0 } : null, event: m?.event ?? null, golden: !!m?.golden, net: net?.phase ?? 'joining', lobby: shared.lobby ?? null,
        reveal: shared.reveal ?? null, result: shared.result ?? null, plan: m?.plan ?? null, stopped: (m?.stopped ?? -1) >= 0, winner: m?.winner ?? '', shift: m?.shift ?? 0,
      },
      me: {
        seat, id: net?.me?.id ?? 'me', role, x: px, y: py, z: pz, yaw: body.yaw, lookYaw: look.yaw, lookPitch: look.pitch, mover: form.mover, kind: form.kind, color: form.color, locked: form.locked,
        dry: v.dry, nerve: v.nerve, soaked: Math.max(0, ((priv?.soakedUntil ?? 0) - now) / 1000), gliding: body.flap, target, fit, watched, danger, tools: toolbox(), gear: { blaster: priv?.blaster ?? 0, gadget: priv?.gadget ?? 0, perk: priv?.perk ?? 0 },
        tank: Math.max(0, gun.tank), tankMax: tankMax(), reload: gun.reloadAt ? clamp(1 - (gun.reloadAt - now) / (b.reload * 1000), 0, 0.99) : 1, charge: gun.charge, energy: energy(),
        hopCue: hop ? { at: (hop.moment - rt) / 1000, seconds: hop.seconds } : null, taunt: wantLooks?.[6] ?? priv?.taunt ?? 3, say: bubble && clock < bubble[1] ? bubble[0] : null, driven: !!priv?.driven, crew: crew.size,
      },
      actors: list, movers, moved, drips, crew, seats, items: (shared.items ?? []).map(([id, g, x, y, z, until, s]) => ({ id, type: GADGETS[g]?.id ?? '', x, y, z, until, seat: s })), events, camera: rig.camera,
    };
  }
  function seatViews(people) {
    return people
      .map((p) => {
        const [r = 0, score = 0, gain = 0, alive = 1, title = 63] = shared.seats?.[p.index] ?? [];
        return { seat: p.index, id: p.id, name: p.name, color: p.color, score, gain, role: ROLES[r] ?? 'yard', alive: !!alive, connected: p.connected !== false, isBot: !!p.isBot, isHost: !!p.isHost, me: p.index === seat, looks: shared.looks?.[p.index] ?? NO_LOOKS, title: AWARDS[title]?.id ?? '' };
      })
      .sort((a, b) => b.score - a.score || a.seat - b.seat);
  }
  function setLooks(looks) {
    wantLooks = [...looks];
    looksAt = 0;
  }

  return {
    handlers,
    bind(n) {
      net = n;
    },
    update,
    act: (name, data) => net.act(name, data),
    press: (name, data) => net.press(name, data),
    setLooks,
    setTaunt(n) {
      setLooks((wantLooks ?? shared.looks?.[seat] ?? NO_LOOKS).map((v, i) => (i === 6 ? n : v)));
    },
    /** For tests and tools: a short summary of what this player knows */
    debug: () => ({
      phase: phase(), round: shared.match?.round ?? 0, left: shared.match?.endsAt ? Math.max(0, (shared.match.endsAt - (net?.time() ?? 0)) / 1000) : 0, world: shared.match?.world ?? defaultWorld, mode: shared.match?.mode ?? 'classic', hiders: shared.match?.dry ?? 0, movers: [...inside.keys()].length + (form.kind >= 0 ? 1 : 0),
      seats: Object.fromEntries(Object.entries(shared.seats ?? {}).map(([i, s]) => [i, [ROLES[s[0]], s[1], !!s[3]]])), me: { seat, role, mover: form.mover, kind: form.kind >= 0 ? KINDS[form.kind].id : '', locked: form.locked, dry: me().dry, x: body.x, y: body.y, z: body.z, warp }, net: net?.phase, corrections: corrections.slice(-12),
    }),
    /** Look somewhere, for tests and pictures */
    face(yaw, pitch = look.pitch) {
      [look.yaw, look.pitch] = [yaw, pitch];
    },
    get round() { return round; },
    modes: offered(MODES), playable,
  };
}
