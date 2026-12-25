// The player's side: moves the own archer at once, draws everybody else from the recent past, flies the own arrow before the host answers,
// and hands one ViewState per frame to visuals, HUD and sound. The host's own page uses the same code.
import { createNet } from '../../../../shared/net.js';
import { createInterpolator } from '../../../../shared/interp.js';
import { hash } from '../../../../shared/rng.js';
import { ACT, CFG, FLAG } from '../config.js';
import { FAIR_BOW, HERO, SPECIAL, ULTIMATE } from '../data/heroes.js';
import { getMap } from '../data/maps.js';
import { solveAim, sweep } from '../sim/collide.js';
import { newBody, placeBody, pushBody } from '../sim/move.js';
import { drawPart, newPilot, stepPilot, swayOf } from '../sim/pilot.js';
import { hedgeEntry } from '../sim/abilities.js';
import { isGolden } from '../sim/arrows.js';
import { baseMods, holdOf } from '../sim/world.js';
import { decodeSnapshot, encodePose, MOVER_KINDS } from '../protocol.js';
import { bend, lookHelp } from './assist.js';
import { createRules } from './game.js';

const FLY = 1000 / CFG.TICK, BALL = MOVER_KINDS.indexOf('snowball'), PEEL = MOVER_KINDS.indexOf('peel');
const TURN = (ULTIMATE.sunbeam.turn * Math.PI) / 180;

/**
 * @param {any} game ONVO context
 * @param {{onShared?:Function,onPhase?:Function,onPlayers?:Function}} hooks
 */
export function createClient(game, hooks = {}) {
  const others = createInterpolator({ yaw: 'angle', pitch: 'linear', draw: 'linear' }, { snap: 5 });
  const things = createInterpolator({ yaw: 'angle' }, { snap: 9 });
  const body = newBody(), pilot = newPilot(), look = { yaw: 0, pitch: 0 }, swayed = { yaw: 0, pitch: 0 }, pace = new Map();
  let latest = null, epoch = -1, epochAt = 0, world = -1, queue = [], flights = new Map(), idleFor = 0, lastControls = '', previous = 0;

  const net = createNet(game, {
    ...createRules({ seed: hash(game.snapshot.session, game.snapshot.self) }),
    onSnapshot(text, info) {
      const s = decodeSnapshot(text);
      if (!s) return;
      if (info.reset || s.n !== world) {
        others.reset();
        things.reset();
        flights.clear();
        pace.clear();
        world = s.n;
        epoch = -1;
        epochAt = 0;
      }
      latest = s;
      others.push(info.time, s.archers.map((a) => [a.i, a]));
      things.push(info.time, s.movers.map((m) => [m.id, m]));
      const row = myRow();
      if (row && row.ep !== epoch && row.fl & FLAG.ALIVE) jump(row.x, row.y, row.z, row.ep, info.time, row.act === ACT.BALL);
    },
    onEvent(name, data, info) {
      const e = { ...data, name, time: info.time };
      if (e.i === slot() && slot() >= 0) {
        if (name === 'push') pushBody(body, e.x, e.y, e.z);
        if (name === 'warp') jump(e.x, e.y, e.z, e.ep, info.time, e.why === 'carry');
        if (name === 'spawn') (look.yaw = e.yaw), (look.pitch = 0), Object.assign(pilot, newPilot(), { nonce: pilot.nonce });
      }
      queue.push(e);
    },
    onShared: (shared, changed) => hooks.onShared?.(shared, changed),
    onPhase: (phase, before) => hooks.onPhase?.(phase, before),
    onPlayers: (players) => hooks.onPlayers?.(players),
  });

  const slot = () => (net.shared.cast ?? []).find((c) => c.id === net.me?.id)?.i ?? -1;
  const myRow = () => latest?.archers.find((a) => a.i === slot());
  /** The host put me somewhere else. Snapshots and events come on different ways, so news from before the last jump must not undo it. */
  function jump(x, y, z, ep, at, ball = false) {
    if (at < epochAt) return;
    epochAt = at;
    placeBody(body, x, y, z);
    if (ball) (body.act = ACT.BALL), (pilot.drawing = false), (pilot.armed = '');
    epoch = ep;
  }
  /** Rolled up in a snowball: my body sticks to the ball everybody sees, moved on to the present. */
  function ride(dt, host, row) {
    let ball = null, near = 64;
    for (const m of things.sample(host).values()) {
      const d = m.k === BALL ? (m.x - row.x) ** 2 + (m.z - row.z) ** 2 : 64;
      if (d < near) (near = d), (ball = m);
    }
    if (!ball) return;
    const k = 1 - Math.exp(-25 * dt);
    body.x += (ball.x - body.x) * k;
    body.y += (ball.y + 0.7 - body.y) * k;
    body.z += (ball.z - body.z) * k;
  }
  /** How fast somebody walks, from what is drawn. Fills vx and vz of the views. */
  function paceOf(i, a, dt) {
    let p = pace.get(i);
    if (!p) pace.set(i, (p = { x: a.x, z: a.z, vx: 0, vz: 0 }));
    const dx = a.x - p.x, dz = a.z - p.z, jumped = dx * dx + dz * dz > 4, k = 1 - Math.exp(-14 * dt);
    p.vx = jumped || dt <= 0 ? 0 : p.vx + (dx / dt - p.vx) * k;
    p.vz = jumped || dt <= 0 ? 0 : p.vz + (dz / dt - p.vz) * k;
    p.x = a.x;
    p.z = a.z;
    return p;
  }

  /**
   * Once per drawn frame.
   * @param {number} dt seconds
   * @param {import('../types.js').Controls} controls from ui/input.js
   * @param {{x:number,y:number,z:number,dx:number,dy:number,dz:number,zoom?:number,free?:boolean}|null} eye camera of the last drawn frame. zoom: look speed factor, free: it is not behind the own archer, the crosshair means nothing
   * @returns {import('../types.js').ViewState}
   */
  function frame(dt, controls, eye) {
    const shared = net.shared, match = shared.match ?? { map: 'sunCourt', cut: 0, mods: {}, rules: {}, s: {}, mode: 'warmup' }, map = getMap(match.map);
    const host = net.hostTime(), delay = net.isHost && net.online ? Math.max(net.delay, CFG.FAIR.HOST_DELAY) : net.delay, time = net.time() - delay;
    const me = slot(), row = myRow(), cast = shared.cast ?? [], who = cast.find((c) => c.i === me), events = [];
    const ready = !!row && latest.n === match.n, zones = shared.zones ?? [];
    // Everybody else as this frame shows them. The crosshair and the aim help see exactly this picture, and the host judges the shot against it.
    const seen = others.sample(time), foes = [], bodies = [];
    for (const c of cast) {
      const a = c.i !== me && seen.get(c.i);
      if (!a) continue;
      const p = paceOf(c.i, a, dt);
      a.vx = p.vx;
      a.vz = p.vz;
      if (!(a.fl & FLAG.ALIVE) || a.fl & FLAG.OUT) continue;
      bodies.push(a);
      if (who && (who.team === null || who.team !== c.team) && !(a.fl & FLAG.HIDDEN)) foes.push(a);
    }
    const thumbs = controls.device === 'touch' || controls.device === 'gamepad', behind = eye && !eye.free;
    const ease = (eye?.zoom ?? 1) * (thumbs && behind && ready ? lookHelp(map, match.cut, eye, foes) : 1), most = host < pilot.holdTo ? TURN * dt : Infinity;
    look.yaw += Math.max(-most, Math.min(most, (controls.lookX || 0) * ease));
    look.pitch = Math.max(-1.2, Math.min(1.2, look.pitch - Math.max(-most, Math.min(most, (controls.lookY || 0) * ease))));

    if (ready && who) {
      const hero = HERO[who.hero], bow = match.rules.sameBow ? FAIR_BOW : hero, alive = !!(row.fl & FLAG.ALIVE), out = !!(row.fl & FLAG.OUT);
      const idle = Math.abs(controls.mx || 0) + Math.abs(controls.my || 0) + Math.abs(controls.lookX || 0) + Math.abs(controls.lookY || 0) > 0 || controls.draw || controls.roll;
      idleFor = idle ? 0 : idleFor + dt;
      if (alive && !out && !(row.fl & FLAG.AWAY)) {
        const c = Math.cos(look.yaw), s = Math.sin(look.yaw), fwd = -(controls.my || 0), side = controls.mx || 0;
        const sway = swayOf(pilot, host, bow);
        if (pilot.drawing) {
          look.yaw += sway.yaw - swayed.yaw;
          look.pitch += sway.pitch - swayed.pitch;
        }
        Object.assign(swayed, sway);
        if (body.act === ACT.BALL) ride(dt, host, row);
        const aim = behind ? solveAim(map, match.cut, eye, { x: eye.dx, y: eye.dy, z: eye.dz }, body, bodies) : look;
        const it = { mx: c * fwd - s * side, mz: s * fwd + c * side, yaw: aim.yaw, pitch: aim.pitch, draw: !!controls.draw, tap: !!controls.tap, cancel: !!controls.cancel, roll: !!controls.roll, special: !!controls.special, ult: !!controls.ult, tip: !!controls.tip };
        if (thumbs && behind && (pilot.drawing || it.tap) && pilot.armed !== 'ult') it.aim = bend(map, match.cut, body, aim, pilot.armed === 'special' ? (SPECIAL[who.lent ?? hero.special.id].speed ?? bow.speed) : bow.speed, foes);
        const peels = latest.movers.filter((m) => m.k === PEEL && m.by !== me && (who.team === null || cast.find((c) => c.i === m.by)?.team !== who.team));
        const env = { map, cut: match.cut, mods: { ...baseMods(), ...match.mods }, now: host, view: time, status: row.fl, zones, slot: me, team: who.team, walk: bow.walk, special: row.cool <= 0 && !match.rules.plain, ult: row.ult >= 100 && !match.rules.plain, hold: holdOf(who.hero), peels };
        const out = stepPilot(pilot, body, it, Math.min(dt, 0.1), env);
        for (const name of out.moves) events.push({ name: 'my:' + name, i: me, time: host });
        for (const [name, data] of out.actions) {
          net.press(name, data);
          if (name === 'shot') events.push(predict(data, me, hero, bow, map, match, host, who));
        }
      }
      net.sendInput(encodePose({ ep: Math.max(0, epoch), t: host, x: body.x, y: body.y, z: body.z, vx: body.vx + body.kx, vy: body.vy, vz: body.vz + body.kz, yaw: body.yaw, pitch: body.pitch, draw: pilot.drawing ? Math.max(0.07, drawPart(host - pilot.drawAt, bow)) : 0, act: body.act, idle: idleFor > 25 || document_hidden() ? 1 : 0 }));
    }

    // Events: at once when they are about me, otherwise when the delayed picture gets there.
    const later = [];
    for (const e of queue) (e.i === me || e.by === me || e.time <= time || host - e.time > 600 ? events : later).push(e);
    queue = later;
    for (const e of events) flight(e, me, host, time);
    const arrows = fly(host, time, me, map, match, events);
    previous = time;

    const archers = [];
    for (const c of cast) {
      const newest = latest?.archers.find((a) => a.i === c.i);
      const a = c.i === me && newest ? { ...newest, x: body.x, y: body.y, z: body.z, yaw: body.yaw, pitch: body.pitch, act: body.act, actTime: body.t, draw: pilot.drawing ? drawPart(host - pilot.drawAt, HERO[c.hero]) : 0 } : seen.get(c.i);
      if (!a) continue;
      archers.push({ ...a, name: c.name, seat: c.id, team: c.team, hero: c.hero, look: c.look, hat: c.hat, wear: c.wear ?? {}, bot: !!c.bot, me: c.i === me, alive: !!(a.fl & FLAG.ALIVE), out: !!(a.fl & FLAG.OUT), flags: a.fl, vx: c.i === me ? body.vx : a.vx || 0, vz: c.i === me ? body.vz : a.vz || 0, teeter: c.i === me && body.teeter, lent: c.lent ?? null });
    }
    return {
      dt, time, host, ready, n: match.n ?? -1, phase: net.phase, lobby: shared.lobby ?? null, mode: match.mode, map, cut: match.cut, mods: { ...baseMods(), ...match.mods }, rules: match.rules, status: match.s ?? {},
      me: archers.find((a) => a.me) ?? null, body, look, holding: pilot.drawing ? host - pilot.drawAt : 0, armed: pilot.armed,
      archers, arrows, loose: latest?.loose ?? [], movers: [...things.sample(time).values()].map((m) => ({ ...m, k: MOVER_KINDS[m.k] })), zones: shared.zones ?? [], stands: shared.stands ?? [], pickups: shared.pickups ?? [], board: shared.board ?? [], events,
    };
  }

  /** The own arrow leaves at once, computed with the numbers the host will use. */
  function predict(d, me, hero, bow, map, match, host, who) {
    const kind = d.k === 'special' ? (who.lent ?? hero.special.id) : d.k === 'ult' ? hero.ult.id : 'arrow', def = SPECIAL[kind], golden = kind === 'arrow' && isGolden(d.d, bow);
    const speed = (def?.speed ?? bow.speed) * (golden ? CFG.GOLDEN_SPEED : 1), f = { a: -d.n, n: d.n, i: me, k: kind, x: d.x + Math.cos(d.a) * CFG.BOW_OUT, y: d.y + CFG.BOW_Y, z: d.z + Math.sin(d.a) * CFG.BOW_OUT, yaw: d.a, p: d.p, v: speed, g: def?.lob ? CFG.GRAVITY * (match.mods.gravity ?? 1) : 0, o: golden ? 1 : 0, t: host, mine: true };
    if (d.k !== 'ult') launch(f, map, match);
    return { ...f, name: 'my:shot', part: drawPart(d.d, bow), time: host };
  }
  function launch(f, map, match) {
    const c = Math.cos(f.p);
    f.vx = Math.cos(f.yaw) * c * f.v;
    f.vy = Math.sin(f.p) * f.v;
    f.vz = Math.sin(f.yaw) * c * f.v;
    // Where it will meet the scenery or a hedge of the other side, if nobody is in the way
    const cast = net.shared.cast ?? [], team = cast.find((c) => c.i === f.i)?.team ?? null, hedges = (net.shared.zones ?? []).filter((q) => q.k === 'hedge' && q.by !== f.i && (q.team === null || q.team !== team));
    let x = f.x, y = f.y, z = f.z, t = 0;
    f.end = Infinity;
    for (let i = 0; i < 60; i++) {
      const s = t + FLY / 1000, nx = f.x + f.vx * s, ny = f.y + f.vy * s - 0.5 * f.g * s * s, nz = f.z + f.vz * s;
      let k = sweep(map, match.cut ?? 0, x, y, z, nx, ny, nz);
      for (const q of hedges) if (f.t >= q.from) k = Math.min(k, hedgeEntry(q, x, y, z, nx, ny, nz));
      if (k <= 1) {
        f.end = t + (s - t) * k;
        break;
      }
      (x = nx), (y = ny), (z = nz), (t = s);
    }
    flights.set(f.a, f);
  }
  /** Arrows follow the events about them. */
  function flight(e, me) {
    if (e.name === 'shot') {
      const own = e.i === me && flights.get(-e.n);
      if (own) {
        flights.delete(own.a);
        own.a = e.a;
        flights.set(e.a, own);
      } else launch({ ...e }, getMap(net.shared.match?.map), net.shared.match ?? {});
    } else if (e.name === 'refuse' && e.i === me) flights.delete(-e.n);
    else if (e.name === 'stick' || e.name === 'hit' || e.name === 'gone') flights.delete(e.a);
  }
  function fly(host, time, me, map, match, events) {
    const list = [];
    for (const [id, f] of flights) {
      // Mine: in the present. Others: start in the past where I see their bow, and catch up on the way so that they arrive on time.
      const now = (host - f.t) / 1000, past = (time - f.t) / 1000, k = f.mine ? 1 : Math.max(0, Math.min(1, past / 0.18)), s = past + (now - past) * k;
      if (s < 0) continue;
      const at = Math.min(s, f.end);
      if (f.mine && s >= f.end && !f.spark) {
        f.spark = true;
        events.push({ name: 'my:spark', x: f.x + f.vx * at, y: f.y + f.vy * at - 0.5 * f.g * at * at, z: f.z + f.vz * at, k: f.k, time: host });
      }
      if (s > Math.min(f.end + 0.5, CFG.ARROW_LIFE)) {
        flights.delete(id);
        continue;
      }
      list.push({ id, n: f.n, i: f.i, k: f.k, golden: !!f.o, mine: !!f.mine, age: s, x: f.x + f.vx * at, y: f.y + f.vy * at - 0.5 * f.g * at * at, z: f.z + f.vz * at, vx: f.vx, vy: f.vy - f.g * at, vz: f.vz, landed: s >= f.end });
    }
    return list;
  }

  return { net, frame, look, body, pilot, get slot() { return slot(); }, get latest() { return latest; } };
}
const document_hidden = () => typeof document !== 'undefined' && document.visibilityState === 'hidden';
export { ACT };
