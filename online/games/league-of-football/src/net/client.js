// The only thing view, interface and audio know about the network: frames, events, presses. Owner: core.
import { createNet } from '../../../../shared/net.js';
import { createSelf } from '../../../../shared/interp.js';
import { FLOW, MOVE, PLAY } from '../data/tuning.js';
import { ACT, NEUTRAL, STATUS, decodeSnapshot, packInput, point, readPress, teamOf } from '../protocol.js';
import { moveBody, params, staticMods, turnTo } from '../sim/body.js';
import { autoAim, passTarget, planPass, planShot } from '../sim/play.js';
import { foreseePower } from '../sim/powers/index.js';
import { createFeed, newFrame } from './frames.js';
import { createReplay } from './replay.js';
import { createRules } from './rules.js';

const STEP = 1 / 60;
/**
 * @param {any} game ONVO context
 * @param {{changed?:()=>void}} [o] changed: shared state, players or phase changed, redraw the menus
 * Returns { net, lobby, frame(dt, control), press(name, data), act(name, data), on(fn), replay, handlers, dispose }.
 * control: { x, z (world axes, -1..1), sprint, load (a shot is being charged), power 0..1 (for ViewFrame.load), aim yaw }
 * on(fn): fn(name, data, { time, own, replay }). Every event once, when its moment is on screen. Own kicks, hops and tackles at once.
 */
export function createClient(game, { changed = () => {} } = {}) {
  const rules = createRules(), feed = createFeed(), replay = createReplay(), f = newFrame(), mine = createSelf({ ignore: 0.1, snap: 3.5, gain: 0.25 });
  const listeners = new Set(), queue = [], expect = [];
  let me = null, acc = 0, ballLead = 0, control = { ...NEUTRAL, power: 0 }, lastGoal = 0, info = null;

  const tell = (name, data, i) => { for (const fn of listeners) fn(name, data, i); };
  const net = createNet(game, {
    ...rules,
    onSnapshot(text, i) {
      if (i.reset) { feed.reset(); replay.reset(); queue.length = 0; me = null; mine.reset(); }
      const s = decodeSnapshot(text);
      feed.push(i.time, s);
      replay.snapshot(i.time, text);
      if (s) reconcile(s.b[f.me], i.time);
    },
    onShared() { info = net?.shared?.match ?? null; f.info = info; f.roster = net?.shared?.roster ?? []; f.me = f.roster.find((r) => r.seat === net.me?.index)?.slot ?? -1; changed(); },
    onEvent(name, data, { time }) {
      const known = expect.findIndex((e) => e.name === name && e.s === data.s && e.until > performance.now());
      if (name === 'kick') feed.kick(time, data);
      replay.event(name, data, time);
      if (known >= 0) return void expect.splice(known, 1); // already seen and heard
      queue.push({ name, data, time });
      if (name === 'goal' && data.value) lastGoal = time;
    },
    onPhase: changed, onPlayers: changed,
  });
  const predicting = () => !net.isHost && net.phase === 'live' && f.me >= 0;

  /** The host's word about my body. */
  function reconcile(b, time) {
    if (!b || !predicting()) { me = null; return; }
    const now = net.hostTime() + net.rtt / 2;
    if (!me || me.slot !== f.me) { me = { slot: f.me, x: b.x, y: b.y, z: b.z, vx: b.vx, vy: 0, vz: b.vz, yaw: b.yaw, dash: null, status: b.status, act: 0, actAt: 0, actUntil: 0, dyn: b, mods: null }; mine.reset(); }
    me.dyn = b; me.flux = b.flux;
    if (b.status !== me.status) {
      // Knocked, frozen or free again: take the host's motion over.
      me.status = b.status; me.vx = b.vx; me.vz = b.vz; me.dash = null;
      if (b.status) { me.act = 0; me.vy = b.y > 0.1 ? 3 : 0; }
    }
    const fix = mine.correct(b, now, net.rtt + 1000 / 15 + (net.hostTime() - time) * 0);
    me.x += fix.x; me.z += fix.z;
    if (fix.snapped) { me.vx = b.vx; me.vz = b.vz; me.dash = null; }
    else if (b.act === ACT.dash && !me.dash) { me.vx = b.vx; me.vz = b.vz; }
  }
  function predict(dt, ahead) {
    const body = f.bodies[f.me], live = f.phase === 'play' || f.phase === 'golden' || f.phase === 'warmup' || f.phase === 'goal';
    if (!me || !body) return null;
    me.mods = staticMods(body.hero, body.boosts);
    acc = Math.min(acc + dt, 0.1);
    const can = me.flux > 1.5, i = { x: control.x, z: control.z, sprint: control.sprint && can, load: control.load, aim: control.aim };
    while (acc >= STEP) { acc -= STEP; moveBody(me, live ? i : NEUTRAL, STEP, { arena: f.arena, gravity: f.gravity }, params(me, !!body.hasBall, !live), ahead - acc * 1000); }
    mine.record(ahead, me);
    const own = { x: me.x, y: me.y, z: me.z, yaw: me.yaw, vx: me.vx, vz: me.vz };
    if (me.actUntil > ahead) { own.act = me.act; own.at = (ahead - me.actAt) / 1000; }
    return own;
  }
  const act = (id, seconds, at) => { me.act = id; me.actAt = at; me.actUntil = at + seconds * 1000; };
  /** What a press will do, shown before the host has heard of it. Only things that nearly always come true. */
  function foresee(name, raw) {
    const b = f.bodies[f.me], d = readPress(name, raw), at = net.hostTime() + net.rtt / 2;
    if (!me || !b || !d || me.status !== STATUS.none) return;
    const said = (n, data) => { expect.push({ name: n, s: f.me, until: performance.now() + 900 }); tell(n, data, { time: at, own: true, replay: false }); };
    const env = { arena: f.arena, goalW: f.goalW, goalH: f.goalH, goalX: f.goalX, gravity: f.gravity }, o = f.ball;
    if ((name === 'kick' || name === 'pass') && f.situation === 'mine' && o) {
      const from = { x: b.x, y: o.y, z: b.z, yaw: b.yaw, team: b.team, keeper: b.keeper, shotSpeed: me.mods.shotSpeed, charge: o.charge, goalie: f.bodies[b.team ? 3 : 7] };
      const to = name === 'pass' ? (d.to >= 0 ? f.bodies[d.to] : passTarget(f, b, d.a)) : null, plan = name === 'pass' ? planPass({ ...from, x: o.x, z: o.z }, to, d, env) : planShot(from, d, env);
      me.yaw = plan.yaw;
      act(name === 'pass' ? (b.keeper ? ACT.throw : d.lob ? ACT.lob : ACT.pass) : b.keeper ? ACT.punt : ACT.kick, 0.4, at);
      const data = { s: f.me, k: name === 'pass' ? (d.lob ? 'lob' : 'pass') : 'shot', b: o.id, n: -1, p: point(o), v: [plan.v.x, plan.v.y, plan.v.z], w: 0, c: o.charge, f: name === 'kick' && o.charge >= 2 ? o.el : 0, to: to?.slot ?? -1, q: !!d.q };
      feed.kick(at, data, true);
      ballLead = 1;
      setTimeout(() => feed.dropGuess(), net.rtt + 350);
      said('kick', data);
    } else if (name === 'hop' && me.y < 0.02 && at > (me.hopAt ?? 0)) {
      const leap = !b.keeper && control.sprint && me.flux >= MOVE.leapCost * me.mods.leapCost, height = (b.keeper ? 1 : leap ? MOVE.leapHeight : MOVE.hopHeight) * me.mods.hop * me.dyn.hop;
      me.vy = Math.sqrt(2 * MOVE.gravity * f.gravity * height); me.y = 0.001; me.hopAt = at + MOVE.hopCooldown * me.mods.hopCooldown * 1000;
      act(leap ? ACT.leap : ACT.hop, (2 * me.vy) / (MOVE.gravity * f.gravity), at);
    } else if (name === 'tackle' && f.situation !== 'mine' && !b.keeper && at > (me.tackleAt ?? 0)) {
      if (d.a != null) me.yaw = d.a;
      if (control.sprint) { me.tackleAt = at + PLAY.slideCooldown * 1000; me.dash = { x: Math.sin(me.yaw), z: Math.cos(me.yaw), speed: PLAY.slideSpeed, until: at + (PLAY.slideLength / PLAY.slideSpeed) * 1000, kind: 'slide' }; act(ACT.slide, 0.4, at); } else { me.tackleAt = at + PLAY.pokeCooldown * 1000; act(ACT.poke, 0.28, at); }
    } else if ((name === 'skill' && b.cd <= 0.05) || (name === 'ult' && b.ult >= 100)) {
      const yaw = d.a ?? me.yaw, p = foreseePower(b.hero, name, me, yaw, d.d);
      if (!p) return;
      if (p.dash) { me.yaw = yaw; me.dash = { ...p.dash, until: at + p.dash.seconds * 1000 }; }
      if (p.jumpTo) { me.x = p.jumpTo.x; me.z = p.jumpTo.z; mine.reset(); }
      act(p.act, p.seconds, at);
    }
  }

  return {
    net, lobby: rules.lobby, replay,
    get me() { return f.me; },
    get lastGoal() { return lastGoal; },
    on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    press(name, data = {}) { if (predicting()) foresee(name, data); net.press(name, data); },
    act: (name, data) => net.act(name, data),
    /** Call once per rendered frame. @returns {import('../protocol.js').ViewFrame} */
    frame(dt, next) {
      if (next) control = next;
      net.sendInput(packInput(control));
      const past = net.time() - net.delay, ahead = predicting() ? net.hostTime() + net.rtt / 2 : past;
      while (queue.length && queue[0].time <= past + 15) { const e = queue.shift(); if (e.name === 'goal' && e.data.value) replay.keep(e.time); tell(e.name, e.data, { time: e.time, own: false, replay: false }); }
      // Goal break: slow motion, celebration, then the replay from the tape.
      if (f.phase === 'goal' && !replay.active && f.phaseTime > FLOW.goalSlow + FLOW.goalCheer && f.phaseLeft > 1 && replay.shown !== lastGoal) { replay.shown = lastGoal; replay.start({ at: lastGoal, roster: f.roster, info: f.info, me: f.me, onEvent: tell }); }
      if (f.phase !== 'goal' && replay.active && !replay.pinned) replay.stop();
      // Free balls live between "their past" and "my present": present when I kicked last or am about to reach it.
      const own = predict(dt, ahead), o = f.ball, b = f.bodies[f.me];
      let want = 0;
      if (own && o && o.owner < 0) { const dist = b ? Math.hypot(o.x - own.x, o.z - own.z) : 99; want = o.last === f.me || dist < 4 ? 1 : dist > 9 ? 0 : 1 - (dist - 4) / 5; }
      const most = (dt * 1000 * 0.25) / Math.max(30, ahead - past);
      ballLead += Math.max(-most, Math.min(most, want - ballLead));
      feed.fill(f, past, past + (ahead - past) * ballLead, dt, own);
      f.load = control.load ? control.power ?? 0 : 0;
      if (b && f.me >= 0) {
        f.target = f.situation === 'mine' ? passTarget(f, f.bodies[f.me], Math.hypot(control.x, control.z) > 0.3 ? Math.atan2(control.x, control.z) : null)?.slot ?? -1 : -1;
        if (f.situation === 'loose' && f.ball) { const q = f.ball, dx = b.x - q.x, dz = b.z - q.z, d = Math.hypot(dx, dz) || 1, v = (q.vx * dx + q.vz * dz) / d; if (v > 3 && d / v < 0.8) f.situation = 'incoming'; }
      } else f.target = -1;
      return replay.frame(dt) ?? f;
    },
    /** The live frame, also while a replay is on screen. */
    get live() { return f; },
    /** Best goal of the match on the results screen. */
    playBest(at) { replay.pinned = replay.start({ at, roster: f.roster, info: f.info, me: f.me, onEvent: tell }); return replay.pinned; },
    handlers: net.handlers,
    dispose() { listeners.clear(); net.dispose(); },
  };
}
export { autoAim, teamOf, turnTo };
