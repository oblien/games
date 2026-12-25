// From the network to one View per frame. Owned by the core package. The rest of the client reads only the View.
//
// Three clocks. now = net.time(): what the host reports arrives in this clock on time. past = now - net.delay: other kids, between two
// snapshots. ball: starts at the clock of the boot that hit it and catches up with `now` within CATCH seconds, so a remote kick leaves the
// boot you see and the ring and the arrival are always in the present, the clock of my own kid and my own finger.
import { createInterpolator } from '../../../../shared/interp.js';
import { BUBBLES, KEEPER_IDS, KIDS, KID, MODS, PLACES, PRESS, STRIKE, fieldFor, twistById } from '../data.js';
import { HOLD, KEEPER0, KEEPER_STATES, KID_STATES, NOBODY, PHASES, decodeSnap, unpackLaunch } from '../protocol.js';
import { emptyView } from '../contract/view.js';
import { at, plan } from '../sim/flight.js';
import { chances, wantsHeader } from '../sim/strike.js';
import { windowsOf } from '../sim/world.js';
import { createPredictor } from './predict.js';
import { createSpace, turnTo } from './space.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** seconds in which a remote kick catches up with the present */
const CATCH = 0.38;
/** Events that show when the ball gets there. Everything else shows when the kids get there, my own things at once. */
const WITH_BALL = new Set(['ball', 'goal', 'void', 'post', 'save', 'out', 'letter', 'count', 'extra']);
const AT_ONCE = new Set(['clock', 'street', 'say', 'bubble', 'whistle', 'heads', 'dad', 'bike', 'keeper', 'freeze', 'votes', 'reveal']);

export function createPresenter() {
  const rows = createInterpolator({ yaw: 'angle', st: 'step', since: 'step', cool: 'step', hold: 'linear', i: 'step' }, { snap: 3 });
  const gloves = createInterpolator({ yaw: 'angle', st: 'step', since: 'step', who: 'step', dir: 'step', h: 'step' }, { snap: 3 });
  const mine = createPredictor(), out = {};
  let net = null, snap = null, snapTime = 0, space = createSpace({}), V = emptyView(space, fieldFor('S', 'park'), { size: 'S', place: 'park', twist: 'none', mods: MODS });
  let ruleKey = '', dusk = 0, queue = [], idle = 0, me = -1, stick = { x: 0, z: 0 };
  /** What the ball does now, and what it will do as soon as its clock gets there. */
  let ball = null, next = [], heat = 0;
  const angles = { x: 0, z: 0 }, last = { x: 0, z: 0 };

  const slots = () => Array.from({ length: 8 }, (_, i) => net?.shared?.['s' + i] ?? null);
  const clock = (i, now) => (i === me || i === NOBODY ? now : now - net.delay);
  /** @param {object} fact { launch } or { own }, t: room time, by: whose boot, mine: predicted */
  function follow(fact, now) {
    if (fact.launch) {
      const p = plan(fact.launch, V.field), lag = fact.mine || fact.by === me || fact.by === NOBODY ? 0 : clamp(now - fact.t, 0, 300);
      ball = { st: 'air', launch: fact.launch, plan: p, t: fact.t, by: fact.by, lag, from: now, mark: 0, mine: !!fact.mine, off: null };
    } else ball = { st: fact.own >= KEEPER0 ? 'hands' : 'feet', own: fact.own, t: fact.t, by: fact.own, from: now, blend: { x: V.ball?.x, y: V.ball?.y, z: V.ball?.z } };
  }
  function known(fact, now) {
    if (fact.launch) mine.launch(fact.launch); else mine.own(fact.own);
    if (fact.launch && ball?.mine && fact.by === me && fact.launch.kind === ball.launch.kind && Math.abs(fact.t - ball.t) < 250) {
      // The flight I already show, now from the host: keep the place on the screen and let the difference fade.
      const a = at(ball.plan, (now - ball.t) / 1000), p = plan(fact.launch, V.field), b = at(p, (now - fact.t) / 1000);
      Object.assign(ball, { launch: fact.launch, plan: p, t: fact.t, mine: false, off: { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z, t: now } });
      return;
    }
    next.push(fact);
  }
  const ballClock = (now) => (ball?.st === 'air' ? now - ball.lag * Math.max(0, 1 - (now - ball.from) / 1000 / CATCH) : now);
  const say = (name, data = {}) => V.events.push({ name, t: V.now, ...data });

  const presenter = {
    /** Give these to createGameNet. */
    callbacks: {
      onSnapshot(d, { time, reset }) {
        const s = decodeSnap(d);
        if (!s) return;
        if (reset) { rows.reset(); gloves.reset(); queue = []; next = []; ball = null; }
        snap = s; snapTime = time; heat = s.ball?.heat ?? 0;
        rows.push(time, s.kids.map((k) => [k.i, { ...k, since: time - k.t * 1000 }]));
        gloves.push(time, s.keepers.map((k, n) => [s.keepers.length === 1 ? (k.x < 0 ? 0 : 1) : n, { ...k, since: time - k.t * 1000 }]));
        const row = s.kids.find((k) => k.i === me);
        if (row) mine.correct(row, time, net.time(), net.rtt);
        // Fallback for somebody who came late or lost the event: the snapshot carries the flight too.
        const b = s.ball;
        if (b && !ball && !next.length) {
          if (b.own === NOBODY) known({ launch: { id: b.id, t0: time - b.age * 1000, p: [b.p.x, b.p.y, b.p.z], v: [b.v.x, b.v.y, b.v.z], kind: 'drop', by: b.by, q: b.q }, t: time - b.age * 1000, by: NOBODY }, time);
          else known({ own: b.own, t: time, by: b.own }, time);
        }
      },
      onEvent(name, data) {
        const now = net.time();
        if (name === 'ball') { const launch = unpackLaunch(data.l); known({ launch, t: launch.t0, by: launch.by }, now); queue.push({ name, data: { t: launch.t0, i: launch.by, kind: launch.kind, q: launch.q, x: launch.p[0], y: launch.p[1], z: launch.p[2] } }); return; }
        if (name === 'own') known({ own: data.i, t: data.t, by: data.i }, now);
        if (name === 'strike' && data.i === me) return; // shown since my own press
        queue.push({ name, data });
      },
    },
    attach(n) { net = n; },
    get view() { return V; },
    /**
     * Sends the controls and makes the View of this frame.
     * @param {number} dt @param {{ screen: import('../contract/view.js').Screen, portrait: boolean, intent: import('../contract/intent.js').Intent }} o
     * @returns {import('../contract/view.js').View}
     */
    update(dt, { screen, portrait, intent }) {
      const now = net.time(), past = now - net.delay, list = slots(), play = net.shared?.play, seat = net.me?.index ?? -1;
      V.events = [];
      me = list.findIndex((s) => s && s.seat === seat && seat >= 0);
      const info = list[me] ?? null, side = info ? info.side : 0;
      if (space.side !== side || space.portrait !== portrait) space = createSpace({ side, portrait });
      if (play) {
        const k = [play.size, play.place, play.twist].join();
        if (k !== ruleKey) { ruleKey = k; const mods = { ...MODS, ...twistById[play.twist]?.mod }; V.rules = { size: play.size, place: play.place, twist: play.twist, mods }; V.field = fieldFor(play.size, play.place, mods); }
      }
      if (V.screen !== screen) { V.screen = screen; say('pose', { screen }); }
      Object.assign(V, { now, dt, side: info ? side : -1, space, mode: net.shared?.lobby?.phase === 'lobby' ? 'warmup' : play?.mode ?? 'street', score: play?.score ?? [0, 0], light: !!play?.light, extra: play?.extra ?? null, phase: PHASES[snap?.ph ?? 0], clock: Math.max(0, (snap?.clock ?? 0) - (snap && V.phase === 'live' ? (now - snapTime) / 1000 : 0)), wind: (snap?.wind ?? 0) * (portrait ? 0 : side ? -1 : 1), slow: 1 });
      const hours = PLACES[V.rules.place].hours, length = play?.length ?? 180, goal = screen === 'play' || screen === 'results' ? hours[0] + (hours[1] - hours[0]) * clamp(1.15 * (1 - V.clock / length), 0, 1) : hours[0];
      V.dusk = dusk += (goal - dusk) * (1 - Math.exp(-dt * (screen === 'play' ? 0.6 : 2)));
      const gx = V.field.halfLen;
      V.goals = { mine: space.toWorld({ x: side ? gx : -gx, z: 0 }), theirs: space.toWorld({ x: side ? -gx : gx, z: 0 }), open: [true, true], half: V.field.goalHalf, height: V.field.goalH };

      // ---- my finger and my kid
      if (info) mine.use(me, info, V.rules, net.shared.lobby.round + ':' + net.shared.lobby.phase); else mine.drop();
      const active = screen === 'play' && !!info;
      stick = active ? space.toSim({ x: intent.x, z: intent.y }) : { x: 0, z: 0 };
      idle = active && !intent.pressed.length && Math.hypot(intent.x, intent.y) < 0.1 ? idle + dt : 0;
      const auto = !active || idle > 20;
      net.sendInput({ x: +stick.x.toFixed(2), z: +stick.z.toFixed(2), h: auto ? HOLD.auto : ['kick', 'pass', 'flick', 'burst'].reduce((h, k) => h | (intent.held[k] ? HOLD[k] : 0), 0) });
      if (active) {
        for (const p of intent.pressed) {
          const t = Math.round(now - Math.max(0, performance.now() - p.t) - (PRESS[intent.source] ?? 0)), data = { t, x: +stick.x.toFixed(2), z: +stick.z.toFixed(2) };
          net.press(p.name, data);
          say('press', { button: p.name, mine: true });
          react(mine.press(p.name, data, now), now);
        }
        for (const r of intent.released) {
          const data = { t: Math.round(now - (PRESS[intent.source] ?? 0)), c: +r.c.toFixed(2), x: +stick.x.toFixed(2), z: +stick.z.toFixed(2) };
          net.press(r.name + 'Up', data);
          react(mine.press(r.name + 'Up', data, now), now);
        }
        if (intent.bubble !== null && BUBBLES[intent.bubble]) net.press('bubble', { b: intent.bubble });
      }
      if (!auto) mine.step(now, dt, stick);

      // ---- kids
      const seen = rows.sample(past), before = new Map(V.kids.map((k) => [k.slot, k]));
      V.kids = [];
      for (const [i, r] of seen) {
        const s = list[i];
        if (!s) continue;
        const own = i === me && !auto && mine.kid, src = own ? mine.kid : r, who = s.seat >= 0 ? net.byIndex(s.seat) : null, old = before.get(i) ?? {}, st = own ? src.st : KID_STATES[r.st], since = own ? src.at : r.since, clk = own ? now : past;
        space.toWorld(src, out);
        const k = { slot: i, id: who?.id ?? 'bot-' + i, name: who?.name ?? s.name, color: who?.color ?? '#fff', side: s.side, mine: s.side === side, me: i === me, bot: s.seat < 0, away: s.away || who?.connected === false, kid: s.kid, alt: s.alt, party: s.party, wheels: s.wheels, style: s.style, x: out.x, z: out.z, yaw: space.yaw(src.yaw), vx: 0, vz: 0, speed: 0, st, t: Math.max(0, (clk - since) / 1000), contact: STRIKE[st]?.wind ?? 0, q: 3, hold: own ? clamp((now - (src.charge || src.lob || now)) / 900, 0, 1) : r.hold / 15, cool: own ? clamp((src.cool - now) / 2000, 0, 1) : r.cool / 8, has: ball?.st === 'feet' && ball.own === i };
        if (old.x !== undefined && dt > 0 && Math.hypot(k.x - old.x, k.z - old.z) < 1.5) { const f = 1 - Math.exp(-dt * 12); k.vx = old.vx + ((k.x - old.x) / dt - old.vx) * f; k.vz = old.vz + ((k.z - old.z) / dt - old.vz) * f; }
        k.speed = Math.hypot(k.vx, k.vz);
        if (old.st && old.st !== st && st === 'land') say('touchdown', { i, x: k.x, z: k.z, mine: k.me });
        V.kids.push(k);
      }
      V.me = V.kids.find((k) => k.me) ?? null;
      V.keepers = [...gloves.sample(past)].map(([n, r]) => ({ slot: KEEPER0 + n, side: n, mine: n === side, who: KEEPER_IDS[r.who], ...space.toWorld(r), yaw: space.yaw(n ? Math.PI : 0), st: KEEPER_STATES[r.st], t: Math.max(0, (past - r.since) / 1000), dir: r.dir === 2 ? 0 : (r.dir === 1) === (n === 0) ? 1 : -1, h: r.h / 3, has: ball?.st === 'hands' && ball.own === KEEPER0 + n }));

      // ---- ball
      while (next.length && clock(next[0].by, now) >= next[0].t) follow(next.shift(), now);
      V.ball = drawBall(now, dt);
      V.ring = V.ball && V.me ? ring(now) : null;
      flush(now, past);
      return V;
    },
  };
  /** Things my own press did at once. */
  function react(events, now) {
    for (const [name, d] of events) {
      if (name === 'strike') say('leap', { kind: d.k, q: d.q, mine: true });
      else if (name === 'ball') { follow({ launch: d.l, t: d.l.t0, by: me, mine: true }, now); mine.launch(d.l); }
      else if (name === 'bubble') say('bubble', { i: me, b: d.b, mine: true });
    }
  }
  function drawBall(now, dt) {
    if (!ball) return null;
    const b = V.ball ?? { x: 0, y: V.field.r, z: 0, vx: 0, vy: 0, vz: 0, ax: 0, ay: 0 }, r = V.field.r * 1.19;
    let p = null;
    if (ball.st === 'air') {
      const t = (ballClock(now) - ball.t) / 1000, s = at(ball.plan, t);
      if (ball.off) { const f = Math.max(0, 1 - (now - ball.off.t) / 160); s.x += ball.off.x * f; s.y = Math.max(V.field.r, s.y + ball.off.y * f); s.z += ball.off.z * f; }
      while (ball.mark < ball.plan.marks.length && ball.plan.marks[ball.mark].t <= t) { const m = ball.plan.marks[ball.mark++]; if (m.kind === 'bounce' || m.kind === 'fence' || m.kind === 'net') say('bounce', { ...space.toWorld(m), y: m.y, power: m.power, kind: m.kind, side: m.side }); }
      p = { ...space.toWorld(s), y: s.y, vx: space.x(s.vx, s.vz), vy: s.vy, vz: space.z(s.vx, s.vz), st: s.vy === 0 && s.y <= V.field.r + 0.01 ? 'roll' : 'air', own: NOBODY, by: ball.launch.by, kind: ball.launch.kind, q: ball.launch.q, age: t };
    } else {
      const who = ball.own < KEEPER0 ? V.kids.find((k) => k.slot === ball.own) : V.keepers.find((k) => k.slot === ball.own);
      if (!who) return V.ball;
      const reach = ball.st === 'feet' ? KID.carry : 0.35, touch = ball.st === 'feet' && who.speed > 0.8 ? 0.12 * Math.abs(Math.sin(now / 130)) : 0, f = clamp((now - ball.from) / 120, 0, 1);
      const x = who.x + Math.cos(who.yaw) * (reach + touch), z = who.z + Math.sin(who.yaw) * (reach + touch), y = ball.st === 'feet' ? V.field.r : 1.0;
      p = { x: f < 1 && ball.blend.x !== undefined ? ball.blend.x + (x - ball.blend.x) * f : x, y: f < 1 && ball.blend.y !== undefined ? ball.blend.y + (y - ball.blend.y) * f : y, z: f < 1 && ball.blend.z !== undefined ? ball.blend.z + (z - ball.blend.z) * f : z, vx: who.vx ?? 0, vy: 0, vz: who.vz ?? 0, st: ball.st, own: ball.own, by: ball.own, kind: 'pass', q: 0, age: 0 };
    }
    const dx = p.x - b.x, dz = p.z - b.z;
    if (Math.hypot(dx, dz) < 3) { angles.x += dx / r; angles.z += dz / r; }
    return Object.assign(p, { r, ax: angles.x, ay: angles.z, heat });
  }
  /** Where the ball comes down for me: the same function that the host judges with. */
  function ring(now) {
    const k = mine.kid;
    if (!k || ball?.st !== 'air' || (ball.by === me && now - ball.t < 120)) return null;
    const c = chances(ball.plan, now, { header: wantsHeader(stick, k.side ? -1 : 1), riding: k.st === 'ride', jump: V.rules.mods.jump })[0];
    if (!c || ball.plan.marks.some((m) => (m.kind === 'goal' || m.kind === 'out') && ball.t + m.t * 1000 < c.contact)) return null;
    const p = space.toWorld(c), from = space.toWorld({ x: ball.launch.p[0], z: ball.launch.p[2] }), left = (c.press - now) / 1000, w = windowsOf({ ball: { lob: NOBODY }, kids: [] }, k);
    return { x: p.x, z: p.z, sx: from.x, sz: from.z, left, land: (c.contact - now) / 1000, grow: clamp(left * 1.5, 0, 2.4), gold: Math.abs(left) <= w.perfect, kind: c.kind, mine: Math.hypot(k.x - c.x, k.z - c.z) < KID.strikeReach + left * KID.run, hidden: false };
  }
  /** Events whose moment has come. */
  function flush(now, past) {
    const t = ballClock(now);
    queue = queue.filter(({ name, data }) => {
      const own = data.i === me || data.by === me, clk = AT_ONCE.has(name) || own ? now : WITH_BALL.has(name) ? t : past;
      if ((data.t ?? 0) > clk) return true;
      const e = { name, ...data, mine: own };
      if (Number.isFinite(data.x)) Object.assign(e, space.toWorld(data));
      V.events.push(e);
      return false;
    });
  }
  return presenter;
}
export { turnTo, KIDS };
