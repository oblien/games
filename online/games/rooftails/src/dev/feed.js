// A pretend match without network: produces real Frames (core/types.js) so view, HUD, sound and worlds can be built and photographed
// before the rules exist. You can walk, become things, lock, shoot and haunt. Other cats follow a script that shows every event.
// Not part of the shipped game. The rules in src/core decide how the game really works.
import { createRng } from '../../../../shared/rng.js';
import { createLobby } from '../../../../shared/lobby.js';
import { DEG, clamp, cm, dist2, forward, lookDir, wrap, yawTo } from '../core/math.js';
import { AWARDS, BLASTERS, CATS, GADGETS, GHOST, HIDER, KINDS, KIND, OPTIONS, PATROL, kindName, roundPlan } from '../core/tables.js';
import { MOVER } from '../core/space.js';
import { buildRound } from '../core/dress.js';
import { createBody, moveBody, tuning } from '../core/motor.js';
import { cameraRig } from '../core/rig.js';
import { HITS } from '../core/wire.js';

const NAMES = ['You', 'Maya', 'Bo', 'Ivo', 'Pixel', 'Mochi', 'Waffle', 'Noodle', 'Ziggy', 'Pepper', 'Comet', 'Biscuit'];
const COLORS = ['#ff5d5d', '#4aa8ff', '#ffd23f', '#5ed66b', '#c77dff', '#ff9a3d', '#3fe0d0', '#ff7ac6', '#a6e22e', '#8d9bff', '#f4f1de', '#b08968'];

/** @param {{worlds:Record<string, any>, world?:string, role?:string, seed?:number, seats?:number, phase?:string, script?:boolean}} o */
export function createFeed({ worlds, world = 'greybox', role = 'patrol', seed = 1, seats = 8, phase = 'hunt', script = true }) {
  const rng = createRng(seed), plan = roundPlan(seats), S = { role, phase, script, dry: 1, nerve: 0.35, taunt: 3, gear: { blaster: 0, gadget: 0, perk: 0 }, charge: 0, tank: 8, reload: 1, energy: 3 };
  let twins = [], round, me, look, clock, time, left, movers, hunters, events, moved, drips, items, nextId, wait, kind, color, locked, mover, hopCue, show, taunts;

  function reset(name = round?.world.id ?? world) {
    round = buildRound(worlds[name], seed, worlds[name].layout.zones.map(() => true));
    const spot = S.role === 'hider' ? round.world.layout.gates.hiders[0] : round.world.layout.gates.patrol[0];
    me = createBody(spot.x, spot.y, spot.z, spot.yaw * DEG);
    look = { yaw: spot.yaw * DEG, pitch: -0.12, zoom: 0 };
    twins = [];
    clock ??= 0;
    time ??= 10000;
    left = S.phase === 'hunt' ? 84 : 20;
    [events, moved, drips, items, taunts] = [[], new Map(), new Map(), [], []];
    [nextId, wait, kind, color, locked, mover, hopCue, show] = [20, 0.5, -1, 0, false, -1, null, 0];
    const free = round.props.filter((p) => p.on < 0 && !p.hook && KINDS[p.kind].cls !== 'huge' && !round.props.some((q) => q.on === p.id));
    movers = Array.from({ length: plan.hiders + 2 }, (_, i) => {
      const p = rng.pick(free), a = rng() * 6.28, b = createBody(p.x + Math.sin(a) * 1.1, p.y, p.z + Math.cos(a) * 1.1, p.yaw);
      return { id: i + 1, seat: i < plan.hiders ? plan.patrol + i : -1, kind: p.kind, color: p.color, body: b, act: 'still', speed: 0, until: rng.range(1, 6), dir: a };
    });
    hunters = Array.from({ length: plan.patrol }, (_, i) => {
      const lane = round.world.layout.lanes[i % round.world.layout.lanes.length];
      return { seat: S.role === 'patrol' ? i + 1 : i, lane, at: 0, step: 1, body: createBody(lane[0][0], round.space.floor(lane[0][0], lane[0][1])?.y ?? 0, lane[0][1]), pose: 'walk', until: 0, wet: false };
    });
    if (S.role === 'patrol') hunters.pop();
  }
  const say = (type, data) => events.push({ type, time, ...data });
  const at = (b, up = 0) => [cm(b.x), cm(b.y + up), cm(b.z)];

  /** What the crosshair rests on, for become and haunt */
  function target(aim) {
    const reach = S.role === 'ghost' ? GHOST.reach : HIDER.become.reach, hit = round.space.ray(aim.x, aim.y, aim.z, aim.dx, aim.dy, aim.dz, reach + 1.5, { radius: 0.12, skip: MOVER + mover });
    if (hit.kind !== 'prop') return null;
    const i = hit.item, k = KINDS[round.space.props.get(hit.id)?.ref.index ?? 0], near = dist2(me.x, me.z, i.x, i.z) < reach + i.w / 2, isMover = hit.id >= MOVER;
    return { kind: k.index, name: kindName(k.index, round.world.id), id: hit.id, mover: isMover, x: i.x, y: i.y, z: i.z, ok: near, why: near ? '' : 'far' };
  }
  function shoot(seat, aim, blaster) {
    const b = BLASTERS[blaster], from = seat === 0 ? [aim.x + aim.dx * 0.3, aim.y - 0.18, aim.z + aim.dz * 0.3].map(cm) : at(aim.body, 0.5), to = [], hits = [];
    let main = -1;
    for (let n = 0; n < b.drops; n++) {
      const dir = lookDir(yawTo(aim.dx, aim.dz) + (n ? (rng() - 0.5) * b.spread * DEG * 2 : 0), Math.asin(aim.dy) + (n ? (rng() - 0.5) * b.spread * DEG : 0)), hit = round.space.ray(aim.x, aim.y, aim.z, ...dir, b.range, { radius: b.radius });
      const isMover = hit.kind === 'prop' && hit.id >= MOVER;
      to.push([cm(hit.x), cm(hit.y), cm(hit.z)]);
      hits.push(HITS.indexOf(hit.kind === 'none' ? 'none' : hit.kind !== 'prop' ? 'wall' : isMover ? 'hider' : 'prop'));
      if (hit.kind === 'prop') {
        main = hit.id;
        drips.set(hit.id, time + HIDER.drip * 1000);
      }
    }
    const back = hits.includes(HITS.indexOf('prop')) && !hits.includes(HITS.indexOf('hider')) ? 1 : 0;
    say('shot', { s: seat, q: 0, b: blaster, from, to, hits, target: main, back, soak: main >= MOVER ? b.soak : 0, c: 1 });
    if (seat === 0 && back) S.dry = Math.max(0, S.dry - b.backfire / 100);
    return main;
  }
  /** One thing after another, so that every effect can be seen */
  const acts = [
    () => { const h = hunters[0], p = round.props.find((q) => dist2(q.x, q.z, h?.body.x, h?.body.z) < 6 && q.on < 0); if (!h || !p) return; const y = p.y + KINDS[p.kind].h / 2 - h.body.y - 0.5, d = dist2(p.x, p.z, h.body.x, h.body.z), l = Math.hypot(d, y); h.body.yaw = yawTo(p.x - h.body.x, p.z - h.body.z); h.pose = 'aim'; h.until = 0.8; shoot(h.seat, { x: h.body.x, y: h.body.y + 0.5, z: h.body.z, dx: (p.x - h.body.x) / l, dy: y / l, dz: (p.z - h.body.z) / l, body: h.body }, 0); },
    () => { const m = rng.pick(movers); say('taunt', { at: at(m.body, 0.3), n: rng.int(0, 7), auto: 0, m: m.id }); },
    () => { const p = rng.pick(round.props); say('haunt', { p: p.id, how: 'twitch', n: 0, to: [p.x, p.y, p.z, p.yaw] }); },
    () => { const h = hunters[0]; if (!h) return; h.pose = 'stomp'; h.until = 0.6; say('stomp', { s: h.seat, at: at(h.body), id: nextId++, when: time, reach: PATROL.stomp.reach }); setHop(h.body); },
    () => { const m = rng.pick(movers), k = rng.int(0, KINDS.length - 2); say('poof', { m: m.id, at: at(m.body), from: m.kind, to: k }); m.kind = k; m.body.y += 0.02; },
    () => { const m = movers.find((v) => v.seat >= 0); if (m) say('late', { m: m.id }); },
    () => { const m = rng.pick(movers); say('caught', { s: Math.max(1, m.seat), by: hunters[0]?.seat ?? 0, kind: m.kind, at: at(m.body), left: 3, assist: -1 }); },
    () => { const h = hunters.at(-1); if (!h) return; h.wet = true; h.pose = 'soaked'; h.until = 3; say('soaked', { s: h.seat, at: at(h.body) }); },
    () => say('say', { s: hunters[0]?.seat ?? 1, n: rng.int(0, 5), side: 'patrol' }),
    () => { const p = round.props.find((q) => KINDS[q.kind].cls === 'tiny' && !moved.has(q.id)); if (!p) return; const to = [p.x + 0.8, round.space.support(p.x + 0.8, p.z, p.y, 0.05)?.y ?? 0, p.z, p.yaw + 2]; say('swat', { s: hunters[0]?.seat ?? 1, target: p.id, from: [p.x, p.y, p.z], to, hit: 2 }); moved.set(p.id, { x: to[0], y: to[1], z: to[2], yaw: to[3] }); },
    () => { const m = rng.pick(movers); say('hairball', { s: Math.max(1, m.seat), m: m.id, at: at(m.body, 0.3), yaw: m.body.yaw, who: [] }); },
    () => { const m = rng.pick(movers); say('burst', { s: Math.max(1, m.seat), m: m.id, at: at(m.body), kind: m.kind }); },
  ];
  function setHop(b) {
    const d = dist2(me.x, me.z, b.x, b.z), s = PATROL.stomp;
    if (S.role === 'hider' && kind >= 0 && d < s.reach) hopCue = { at: s.delay + s.perMetre * d, seconds: s.delay };
  }

  const tool = (show, wait = 0, of = 1, l = 0, max = 0, ready = wait <= 0) => ({ show, wait, of, left: l, max, ready });
  function update(dt, c = {}, { portrait = false } = {}) {
    dt = Math.min(dt, 0.1);
    clock += dt;
    time += dt * 1000;
    left = Math.max(0, left - dt);
    const move = c.move ?? { x: 0, y: 0, mag: 0 }, live = !['reveal', 'score', 'podium'].includes(S.phase);
    look.yaw = wrap(look.yaw - (c.look?.dx ?? 0));
    look.pitch = clamp(look.pitch - (c.look?.dy ?? 0), -1.25, 1.1);
    look.zoom = clamp(look.zoom + (c.zoom && S.role === 'patrol' ? dt : -dt) / 0.15, 0, 1);
    const [fx, fz] = forward(look.yaw), wx = -fz * move.x - fx * move.y, wz = fx * move.x - fz * move.y;
    const actorRole = S.role === 'yard' ? 'hider' : S.role, t = { ...tuning(actorRole, kind), skip: MOVER + mover };
    let speed = 0;
    if (S.role === 'ghost') {
      const [dx, dy, dz] = lookDir(look.yaw, look.pitch), v = GHOST ? CATS.ghost.run : 8;
      me.x = clamp(me.x + (wx * 1 + 0 * dx) * v * dt, -23, 23);
      me.z = clamp(me.z + (wz * 1 + 0 * dz) * v * dt, -23, 23);
      me.y = clamp(me.y - move.y * dy * v * dt, -0.5, 8);
      speed = move.mag * v;
      if (move.mag > 0.1) me.yaw = yawTo(wx, wz);
    } else if (live && !(locked && !c.jump)) {
      if (locked && c.jump) {
        locked = false;
        say('bolt', { m: mover, at: at(me) });
      }
      const out = moveBody(me, { x: wx, z: wz, run: c.run, jump: c.jump, hold: c.jumpHeld }, dt, round.space, t);
      speed = Math.hypot(me.vx, me.vz);
      if (kind < 0 && S.role !== 'patrol' && speed > 0.3) me.yaw = yawTo(me.vx, me.vz);
      if (S.role === 'patrol') me.yaw = look.yaw;
      if (kind >= 0 && c.jump && !out.jumped && !me.ground) {
        say('burst', { s: 0, m: mover, at: at(me), kind });
        round.space.take(MOVER + mover);
        kind = mover = -1;
        me.vy = HIDER.burst.up;
        me.flap = true;
        me.glide = HIDER.burst.glide;
      }
    }
    if (kind >= 0) {
      me.yaw = wrap(me.yaw + (c.turn ?? 0));
      if (c.lock) {
        locked = !locked;
        if (locked) {
          const fit = round.space.settle(kind, me.x, me.y, me.z, me.yaw, { skip: MOVER + mover });
          if (fit) Object.assign(me, fit);
          else locked = false;
          me.vx = me.vz = 0;
          say('settle', { m: mover, at: at(me) });
        }
      }
      round.space.put(MOVER + mover, kind, me.x, me.y, me.z, me.yaw);
    }
    const seen = { role: actorRole, kind, locked, x: me.x, y: me.y, z: me.z, zoom: look.zoom, portrait, mover: MOVER + mover }, rig = cameraRig(seen, look.yaw, look.pitch, round.space), aim = target(rig.aim);
    S.reload = Math.min(1, S.reload + dt / BLASTERS[S.gear.blaster].reload);
    if (S.reload >= 1 && S.tank <= 0) S.tank = BLASTERS[S.gear.blaster].tank;
    S.next = Math.max(0, (S.next ?? 0) - dt);
    if (S.role === 'patrol' && c.mainHeld && S.next <= 0 && S.tank > 0 && live) {
      S.next = BLASTERS[S.gear.blaster].every;
      if (--S.tank === 0) S.reload = 0;
      shoot(0, { ...rig.aim, body: me }, S.gear.blaster);
    }
    if ((S.role === 'hider' || S.role === 'yard') && c.main && aim?.ok) {
      if (mover < 0) mover = 0;
      say('poof', { m: mover, at: at(me), from: kind, to: aim.kind });
      kind = aim.kind;
      color = aim.mover ? movers.find((m) => m.id === aim.id - MOVER)?.color ?? 0 : round.props[aim.id].color;
      locked = false;
    }
    if (S.role === 'ghost' && aim && (c.main || c.hop || c.whistle)) say('haunt', { p: aim.id, how: c.hop ? 'hop' : c.whistle ? 'whistle' : 'twitch', n: S.taunt, to: [aim.x, aim.y, aim.z, 0] });
    if (S.role === 'patrol' && c.stomp) say('stomp', { s: 0, at: at(me), id: nextId++, when: time, reach: PATROL.stomp.reach });
    if (c.taunt >= 0) say('taunt', { at: at(me, 0.3), n: c.taunt, auto: 0, m: mover });
    if (c.hairball) say('hairball', { s: 0, m: mover, at: at(me, 0.3), yaw: look.yaw, who: [] });
    if (c.say >= 0) say('say', { s: 0, n: c.say, side: S.role === 'patrol' ? 'patrol' : 'hider' });
    if (hopCue && (hopCue.at -= dt) < -0.2) hopCue = null;

    for (const m of movers) {
      if (!S.script) break;
      m.until -= dt;
      if (m.until <= 0) {
        m.act = m.act === 'still' ? (rng.chance(0.3) ? 'run' : 'walk') : 'still';
        m.until = m.act === 'still' ? rng.range(3, 9) : rng.range(0.6, 1.6);
        m.dir = rng() * 6.28;
        if (m.act === 'still') say('settle', { m: m.id, at: at(m.body) });
      }
      const [dx, dz] = forward(m.dir), on = m.act === 'still' ? 0 : 1;
      moveBody(m.body, { x: dx * on, z: dz * on, run: m.act === 'run' }, dt, round.space, { ...tuning('hider', m.kind), skip: MOVER + m.id });
      m.speed = Math.hypot(m.body.vx, m.body.vz);
      round.space.put(MOVER + m.id, m.kind, m.body.x, m.body.y, m.body.z, m.body.yaw);
    }
    for (const h of hunters) {
      h.until -= dt;
      if (h.until > 0) continue;
      [h.pose, h.wet] = ['walk', false];
      let [x, z] = h.lane[h.step];
      if (dist2(h.body.x, h.body.z, x, z) < 0.4) {
        if (h.step === h.lane.length - 1) h.at = -1;
        if (h.step === 0) h.at = 1;
        h.step = clamp(h.step + (h.at || 1), 0, h.lane.length - 1);
        [x, z] = h.lane[h.step];
      }
      const yaw = yawTo(x - h.body.x, z - h.body.z), [dx, dz] = forward(yaw);
      h.body.yaw = yaw;
      moveBody(h.body, { x: dx, z: dz }, dt, round.space, { ...tuning('patrol'), flat: true });
    }
    if (S.script && live && (wait -= dt) <= 0) {
      wait = 1.4;
      acts[show++ % acts.length]();
    }
    for (const [id, until] of drips) if (until < time) drips.delete(id);

    const danger = Math.max(0, ...hunters.map((h) => 1 - dist2(h.body.x, h.body.z, me.x, me.z) / 6)), hiding = S.role === 'hider' || S.role === 'yard';
    const out = {
      dt, clock, time, round,
      match: {
        phase: S.phase, world: round.world.id, mode: 'classic', round: 2, rounds: 4, left, total: S.phase === 'hunt' ? plan.hunt : 25, open: round.open, hiders: 3, hidersMax: plan.hiders,
        tail: S.phase === 'tail' ? { seat: 4, bell: 0, ring: (clock % 6) / 6 } : null, event: S.event ? { id: S.event, until: time + 4000 } : null, golden: false, net: 'solo', lobby: lobbyView,
        reveal: S.phase === 'reveal' ? movers.slice(0, 3).map((m, i) => ({ seat: Math.max(1, m.seat), kind: m.kind, color: m.color, x: m.body.x, y: m.body.y, z: m.body.z, yaw: m.body.yaw, walked: 6 - i, looked: 4 + i, by: 0 })) : null,
        result: S.phase === 'score' || S.phase === 'podium' ? sampleResult(S.phase, seats) : null,
      },
      me: {
        seat: 0, id: 'me', role: S.role, x: me.x, y: me.y, z: me.z, yaw: me.yaw, lookYaw: look.yaw, lookPitch: look.pitch, mover, kind, color, locked, dry: S.dry, nerve: S.nerve, soaked: S.soaked ?? 0, gliding: me.flap,
        target: S.role === 'patrol' ? null : aim, fit: hiding && kind >= 0 && !locked ? { paws: /** @type {any} */ (Math.floor(clock) % 4), tip: 'Straighten up' } : null, watched: danger > 0.6 ? 0.8 : 0, danger,
        tools: {
          become: tool(hiding, 0, 20, 2, 3), bolt: tool(hiding && kind >= 0, 0, 8), burst: tool(hiding && kind >= 0, 0, 5), decoy: tool(hiding && kind >= 0, 0, 1, 2, 2), hairball: tool(hiding, 12, 45), taunt: tool(hiding && kind >= 0, 0, 3),
          fire: tool(S.role === 'patrol', S.next, BLASTERS[S.gear.blaster].every), stomp: tool(S.role === 'patrol', 9, 16), gadget: tool(S.role === 'patrol', 0, 25, 2, GADGETS[S.gear.gadget].charges), swat: tool(false),
          twitch: tool(S.role === 'ghost'), hop: tool(S.role === 'ghost'), whistle: tool(S.role === 'ghost'),
        },
        gear: S.gear, tank: S.tank, tankMax: BLASTERS[S.gear.blaster].tank, reload: S.reload, charge: S.charge, energy: S.energy, hopCue, taunt: S.taunt, say: null,
      },
      actors: [
        ...(kind >= 0 && hiding ? [] : [{ seat: 0, me: true, form: S.role === 'patrol' ? 'patrol' : S.role === 'ghost' ? 'ghost' : 'cat', x: me.x, y: me.y, z: me.z, yaw: me.yaw, pitch: look.pitch, speed, pose: me.flap ? 'glide' : !me.ground && S.role !== 'ghost' ? (me.vy > 0 ? 'jump' : 'fall') : speed > 4.6 ? 'run' : speed > 0.3 ? 'walk' : S.role === 'patrol' && c.mainHeld ? 'aim' : 'idle', wet: false, tank: S.tank, blaster: S.gear.blaster, looks: [0, 1, 0, 0, 0, 0, 3, 0], name: null, alpha: 1 }]),
        ...hunters.map((h) => ({ seat: h.seat, me: false, form: 'patrol', x: h.body.x, y: h.body.y, z: h.body.z, yaw: h.body.yaw, pitch: -0.1, speed: Math.hypot(h.body.vx, h.body.vz), pose: h.pose, wet: h.wet, tank: 6, blaster: h.seat % 3, looks: [h.seat % 10, 0, h.seat % 4, 0, 0, 0, 0, 0], name: NAMES[h.seat], alpha: 1 })),
      ],
      movers: [...(kind >= 0 ? [{ id: mover, kind, color, x: me.x, y: me.y, z: me.z, yaw: me.yaw, act: locked ? 'still' : !me.ground ? 'air' : speed > 3 ? 'run' : speed > 0.2 ? 'walk' : 'still', speed, me: true }] : []), ...movers.map((m) => ({ id: m.id, kind: m.kind, color: m.color, x: m.body.x, y: m.body.y, z: m.body.z, yaw: m.body.yaw, act: m.body.ground ? m.act : 'air', speed: m.speed, me: false })), ...twins],
      moved, drips, crew: new Map(S.role === 'patrol' ? [] : movers.filter((m) => m.seat >= 0).map((m) => [m.id, m.seat])), items,
      seats: Array.from({ length: seats }, (_, i) => ({ seat: i, id: i ? 's' + i : 'me', name: NAMES[i], color: COLORS[i], score: 142 - i * 13, gain: 30 - i * 3, role: i < plan.patrol ? 'patrol' : 'hider', alive: i % 4 !== 3, connected: i !== 5, isBot: i > 3, isHost: i === 0, me: i === 0, looks: [i % 10, 0, 0, 0, 0, 0, 0, 0], title: i === 1 ? 'statue' : '' })),
      events, camera: rig.camera,
    };
    events = [];
    return out;
  }
  const lobby = createLobby({ options: OPTIONS, minPlayers: 1, maxPlayers: 12, bots: { fill: (o) => o.fill } }), lobbyState = lobby.init({});
  for (let i = 0; i < 4; i++) lobby.join(lobbyState, { id: i ? 's' + i : 'me', index: i, isBot: i > 2, owner: null });
  const lobbyView = lobby.view(lobbyState);
  reset();
  return {
    update,
    get round() { return round; },
    /** set({ role, phase, world, seed, script, x, y, z, yaw (degrees), pitch, kind: 'barrel', locked, dry, event, gear, twin }) */
    set(p) {
      if (p.seed !== undefined) seed = p.seed;
      for (const k of ['role', 'phase', 'script', 'dry', 'nerve', 'event', 'gear', 'soaked', 'tank', 'reload', 'energy', 'charge']) if (p[k] !== undefined) S[k] = p[k];
      if (p.world || p.role || p.phase || p.seed !== undefined) reset(p.world);
      if (p.x !== undefined) [me.x, me.z, me.y] = [p.x, p.z, p.y ?? round.space.floor(p.x, p.z)?.y ?? 0];
      if (p.yaw !== undefined) look.yaw = me.yaw = p.yaw * DEG;
      if (p.pitch !== undefined) look.pitch = p.pitch * DEG;
      if (p.kind) [kind, mover, color] = [KIND[p.kind].index, 0, 0];
      if (p.locked !== undefined) locked = p.locked;
      // No-Tell test: innocent number `twin` disappears and a locked cat takes its place. The picture must not change by a single pixel.
      if (p.twin !== undefined) {
        const q = round.props[p.twin];
        moved.set(q.id, { x: q.x, y: q.y, z: q.z, yaw: q.yaw, gone: true });
        twins.push({ id: 47 - twins.length, kind: q.kind, color: q.color, x: q.x, y: q.y, z: q.z, yaw: q.yaw, act: 'still', speed: 0, me: false });
      }
    },
    /** Show one event now: a number from the script or your own { type, ... } */
    play: (n) => (typeof n === 'number' ? acts[n]() : say(n.type, n)),
    acts: acts.length,
  };
}
export function sampleResult(phase, seats = 8) {
  const rows = Array.from({ length: seats }, (_, i) => ({ seat: i, score: 142 - i * 13, gain: 61 - i * 6, notes: i === 0 ? ['Maya soaked you twice.'] : [] }));
  return { kind: phase === 'podium' ? 'match' : 'round', winner: 'hiders', rows, awards: AWARDS.slice(0, seats).map((a, i) => ({ seat: i, id: a.id, n: 7 })), hurt: 23, next: Object.fromEntries(rows.map((r) => [r.seat, r.seat < 2 ? 'patrol' : 'hider'])) };
}
