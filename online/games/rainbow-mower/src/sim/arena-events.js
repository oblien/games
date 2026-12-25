// The six arena events in the middle of a Turf Rumble, breakable hay walls and snowmen. System, see Hooks in world.js. OWNER: modes.
//
// Event 'arena' { name, state, x, z, data }. state: 0 warning, 1 it happens, 2 over.
//   name        x, z                          data
//   sprinklers  0, 0                          radius of the four circles that turn wild. Movers 'sprinkler' (state 0 comes up, 1 on), yaw = where the water goes
//   ducks       where Mama Duck comes from    seconds she needs. Movers 'duck' and 'duckling' (0 walks, 1 swims, 2 bumped)
//   golf        0, 0                          number of balls. Movers 'golfball' (0 falls towards x, z, 1 rolls out)
//   stampede    where the sheep come from     width of the lane, negative when they run to the left. Movers 'sheep' (1 running, 2 bumped)
//   blizzard    direction of the wind         seconds. Movers 'snowball' (state 0 to 3: size). The prop 'freeze' turns solid: bigger ice pond
//   river       0, 0                          seconds until or while the lava runs. The props 'river' turn solid. Then golden grass grows on the banks
import { RUMBLE, PACK } from '../tune.js';
import { ITEMS, BALE_GRASS } from '../content.js';
import { MOVERS } from '../protocol.js';
import { cellsOf, collide, distAt, setProp, surfaceAt, WHAT } from './arenas.js';
import { GOLDEN, WILD } from './lawn.js';
import { sawAt } from './drive.js';
import { wakeGoose } from './goose.js';
import { due } from './gold.js';
import { addMover, dropMover, emit, flying, live, ram, scatter, toss } from './world.js';

const near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const reach = (m, o) => Math.min(near(m, o), near(sawAt(m), o));
const kind = (w, name) => w.movers.filter((o) => o.kind === name);
const KIND = Object.fromEntries(MOVERS.map((name, i) => [name, i]));
const tell = (w, name, state, x = 0, z = 0, data = 0) => emit(w, 'arena', { name, state, x, z, data });
const circle = (w, x, z, r) => cellsOf(w.arena, { x, z, rx: r, rz: r, oval: true });
/** Back to tall wild grass, except porches and gold. */
function wild(w, i) {
  const { lawn } = w;
  if (lawn.own[i] !== WILD && lawn.own[i] !== GOLDEN && !lawn.home[i]) lawn.set(i, WILD, w.t);
}

/**
 * Everything that hits with BOOST in this step, whatever BOOST means for that mower: a dash, the landing of a hop, a saw in the air.
 * at: the places that hurt. more: extra reach in metres. m.lastDash tells one BOOST from the next.
 * @returns {{m:object, at:{x:number,z:number}[], more:number, thrown:boolean}[]}
 */
export function strikes(w) {
  const out = [];
  for (const m of live(w)) {
    if (m.landed === w.t) out.push({ m, at: [m], more: 0.8, thrown: false });
    else if (m.dash > 0 && !flying(m)) out.push({ m, at: [m, sawAt(m)], more: 0, thrown: false });
  }
  for (const o of w.movers) if (o.kind === 'saw' && w.mowers[o.by]) out.push({ m: w.mowers[o.by], at: [o], more: 0, thrown: true });
  return out;
}
/** Metres between a strike and something that stands there. */
export const strikeGap = (s, o) => Math.min(...s.at.map((p) => near(p, o))) - s.more;

/** Hay walls and snowmen break when BOOST hits them. Also used by the Big Garden. */
export const walls = {
  id: 'walls',
  step(w) {
    if (w.arena.props.some((p) => p.solid && (p.kind === 'hay' || p.kind === 'snowman'))) for (const s of strikes(w)) smash(w, s);
  },
};

export const arenaEvents = {
  id: 'arena',
  step(w, dt) {
    walls.step(w);
    const name = w.arena.event, e = EVENTS[name];
    if (!e) return;
    // In a short match right before Rent Day and not on top of it.
    const at = w.len < 150 ? w.len / 2 - 10 : RUMBLE.eventAt;
    if (due(w, dt, at)) w.m.event = { name, at: w.t, on: false, ...e.start(w) };
    const s = w.m.event;
    if (!s) return;
    const t = w.t - s.at;
    if (!s.on && t >= e.warn) (s.on = true), e.begin?.(w, s);
    if (s.on && e.run(w, s, t - e.warn, dt)) (w.m.event = null), tell(w, name, 2);
  },
  /** A new host continues after the event: no lava stays behind. */
  load(w) {
    w.arena.props.forEach((p, index) => p.kind === 'river' && setProp(w.arena, index, false));
  },
};

const EVENTS = {
  sprinklers: {
    warn: 2.5, time: 6,
    start(w) {
      const X = w.arena.w / 2, Z = w.arena.h / 2, r = Math.min(7, w.arena.h * 0.15);
      tell(w, 'sprinklers', 0, 0, 0, r);
      return { r, all: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sz], k) => addMover(w, { kind: 'sprinkler', x: sx * X * 0.66, z: sz * Z * 0.62, yaw: k * 1.3 })) };
    },
    begin(w, s) {
      for (const o of s.all) o.state = 1;
      tell(w, 'sprinklers', 1, 0, 0, s.r);
    },
    run(w, s, t, dt) {
      // One and a half turns: the grass grows back where the water falls.
      for (const o of s.all) {
        const from = o.yaw, turn = (Math.PI * 3 * dt) / this.time;
        o.yaw += turn;
        for (const i of circle(w, o.x, o.z, s.r)) {
          const a = Math.atan2(w.lawn.x(i) - o.x, w.lawn.z(i) - o.z) - from, k = a - Math.PI * 2 * Math.floor(a / (Math.PI * 2));
          if (k <= turn + 0.06) wild(w, i);
        }
      }
      if (t < this.time) return false;
      for (const o of s.all) dropMover(w, o);
      return true;
    },
  },

  ducks: {
    warn: 1,
    start(w) {
      const X = w.arena.w / 2 - 1.5, dir = w.rng.sign(), z = w.rng.sign() * w.arena.h * 0.07, bend = w.rng.range(-1, 1) * w.arena.h * 0.05;
      const way = (d) => ({ x: dir * (d - X), z: z + Math.sin((d / X) * 2.2) * bend }), time = (X * 1.16) / 2.3 + (X * 0.84) / 5;
      tell(w, 'ducks', 0, way(0).x, way(0).z, Math.round(time));
      return { X, way, d: 0, all: Array.from({ length: 8 }, (_, k) => addMover(w, { kind: k ? 'duckling' : 'duck', ...way(0), yaw: (dir * Math.PI) / 2, lag: k ? 0.6 + k * 1.05 : 0, hop: 0, bump: 0 })) };
    },
    begin: (w) => tell(w, 'ducks', 1),
    run(w, s, t, dt) {
      const wet = (o) => surfaceAt(w.arena, o.x, o.z) === WHAT.water, [mama] = s.all;
      s.d += (wet(mama) ? 5 : 2.3) * dt;
      for (const o of [...s.all]) {
        const d = s.d - o.lag;
        if (d < 0) continue;
        if (d > s.X * 2) {
          s.all.splice(s.all.indexOf(o), 1);
          dropMover(w, o);
          continue;
        }
        const p = s.way(d), q = s.way(d + 0.5);
        o.x = p.x;
        o.z = p.z;
        o.yaw = Math.atan2(q.x - p.x, q.z - p.z);
        o.hop = Math.max(0, o.hop - dt);
        o.y = o.hop > 0 ? Math.sin((o.hop / 0.6) * Math.PI) * 1.6 : 0;
        o.state = o.hop > 0 ? 2 : wet(o) ? 1 : 0;
        if (o.hop > 0) continue;
        const m = live(w).find((q2) => !flying(q2) && q2.stun <= 0 && reach(q2, o) < 1);
        if (!m) continue;
        // Never hurt, always furious: quack, and the goose has a new favourite.
        o.hop = 0.6;
        m.stat.ducks++;
        emit(w, 'bump', { slot: m.slot, kind: KIND[o.kind], x: o.x, z: o.z });
        if (w.t > (m.duckAt ?? -9) + 6) (m.duckAt = w.t), wakeGoose(w, { target: m.slot, time: 8 });
      }
      return !s.all.length;
    },
  },

  golf: {
    warn: 1.6, balls: 14, time: 8, fall: 1.2,
    start(w) {
      tell(w, 'golf', 0, 0, 0, this.balls);
      return { left: this.balls, next: 0, all: [] };
    },
    begin: (w) => tell(w, 'golf', 1, 0, 0, 14),
    run(w, s, t, dt) {
      if (s.left && t >= s.next) {
        s.next += this.time / this.balls;
        const p = target(w, s.left-- % 2 === 0);
        s.all.push(addMover(w, { kind: 'golfball', ...p, y: 12, yaw: w.rng.range(-3, 3), age: 0 }));
      }
      for (const o of [...s.all]) {
        o.age += dt;
        if (o.state) {
          // It bounces on for a moment and rolls out.
          const k = o.age - this.fall;
          o.y = Math.abs(Math.sin(k * 5)) * Math.max(0, 1.4 - k * 1.6);
          o.x += Math.sin(o.yaw) * dt * Math.max(0, 3 - k * 3);
          o.z += Math.cos(o.yaw) * dt * Math.max(0, 3 - k * 3);
          if (k > 1.1) dropMover(w, o), s.all.splice(s.all.indexOf(o), 1);
          continue;
        }
        o.y = 12 * (1 - o.age / this.fall);
        if (o.age < this.fall) continue;
        o.state = 1;
        o.y = 0;
        for (const m of live(w)) if (!flying(m) && near(m, o) < 1.7) ram(w, golfer(o), m, 5, 0, o);
      }
      return !s.left && !s.all.length;
    },
  },

  stampede: {
    warn: 2.5, speed: 7, half: 3,
    start(w) {
      const { stalls, w: wide, h } = w.arena, lanes = [0, -0.42, 0.42].map((k) => (k * h) / 2).filter((z) => stalls.every((q) => Math.abs(q.z - z) > this.half + 2.2));
      const dir = w.rng.sign(), z = lanes.length ? w.rng.pick(lanes) : h * 0.21, x = -dir * (wide / 2 - 1);
      tell(w, 'stampede', 0, x, z, dir * this.half * 2);
      return { dir, z, x, all: null };
    },
    begin(w, s) {
      tell(w, 'stampede', 1, s.x, s.z, s.dir * this.half * 2);
      s.all = Array.from({ length: 12 }, (_, k) =>
        addMover(w, { kind: 'sheep', x: s.x, z: s.z + ((k % 3) - 1) * 2 + w.rng.range(-0.4, 0.4), yaw: (s.dir * Math.PI) / 2, state: 1, wait: Math.floor(k / 3) * 0.55 + w.rng.range(0, 0.25), lane: ((k % 3) - 1) * 2, side: 0, aside: 0 }));
    },
    run(w, s, t, dt) {
      for (const o of [...s.all]) {
        if ((o.wait -= dt) > 0) continue;
        o.aside = Math.max(0, o.aside - dt);
        const back = s.z + o.lane - o.z, vz = o.aside > 0 ? o.side * 7 : Math.max(-2.5, Math.min(2.5, back * 1.5)), vx = s.dir * this.speed * (o.aside > 0 ? 0.35 : 1);
        o.x += vx * dt;
        o.z = Math.max(1 - w.arena.h / 2, Math.min(w.arena.h / 2 - 1, o.z + vz * dt));
        o.yaw = Math.atan2(vx, vz);
        o.state = o.aside > 0 ? 2 : 1;
        // Hay walls and stalls: they jump. Otherwise a gallop.
        const d = distAt(w.arena, o.x + s.dir * 0.8, o.z);
        o.y = o.aside > 0 ? Math.sin((o.aside / 0.7) * Math.PI) * 1.1 : d < 0.9 ? Math.min(1.6, 1.8 - Math.max(0, d) * 1.8) : Math.abs(Math.sin(w.t * 9 + o.id)) * 0.25;
        if (Math.abs(o.x) > w.arena.w / 2 - 0.8 && o.x * s.dir > 0) {
          s.all.splice(s.all.indexOf(o), 1);
          dropMover(w, o);
          continue;
        }
        for (const i of circle(w, o.x, o.z, 1.15)) wild(w, i);
        if (o.aside > 0) continue;
        const m = live(w).find((q) => !flying(q) && q.stun <= 0 && reach(q, o) < 1.2);
        if (!m) continue;
        o.aside = 0.7;
        o.side = o.z >= m.z ? 1 : -1;
        m.stat.sheep++;
        emit(w, 'bump', { slot: m.slot, kind: KIND.sheep, x: o.x, z: o.z });
      }
      return !s.all.length;
    },
  },

  blizzard: {
    warn: 2, time: 8, balls: 7,
    start(w) {
      const dir = w.rng.sign();
      tell(w, 'blizzard', 0, dir, 0, this.time);
      return { dir, left: this.balls, next: 0, all: [] };
    },
    begin(w, s) {
      tell(w, 'blizzard', 1, s.dir, 0, this.time);
      const index = w.arena.props.findIndex((p) => p.kind === 'freeze');
      if (index >= 0 && setProp(w.arena, index, true)) emit(w, 'prop', { index, solid: 1, by: -1 });
    },
    run(w, s, t, dt) {
      const { arena } = w, X = arena.w / 2 - 1, Z = arena.h / 2 - 2.5;
      if (s.left && t >= s.next) {
        // One lane each, in mixed order, so nobody is safe for long.
        s.next += this.time / this.balls;
        const lane = (s.left * 3) % this.balls;
        s.left--;
        s.all.push(addMover(w, { kind: 'snowball', x: -s.dir * X, z: ((lane + 0.5) / this.balls - 0.5) * 2 * Z, yaw: (s.dir * Math.PI) / 2, age: 0, drift: w.rng.range(-0.8, 0.8) }));
      }
      for (const o of [...s.all]) {
        o.age += dt;
        o.x += s.dir * 8 * dt;
        o.z += Math.sin(o.age * 1.7) * o.drift * dt * 2;
        o.state = Math.min(3, Math.floor(o.age * 0.9));
        const r = 0.7 + o.state * 0.2;
        let gone = o.x * s.dir > X || (o.age > 0.5 && distAt(arena, o.x, o.z) < 0.35);
        if (!gone) for (const i of circle(w, o.x, o.z, r)) wild(w, i);
        const m = live(w).find((q) => !flying(q) && q.stun <= 0 && near(q, o) < r + 0.8);
        if (m && !gone) {
          gone = true;
          emit(w, 'bump', { slot: m.slot, kind: KIND.snowball, x: o.x, z: o.z });
          if (m.safe <= 0 && m.frenzy <= 0) {
            const count = scatter(w, m, 2);
            if (count) emit(w, 'drop', { slot: m.slot, count });
            m.safe = Math.max(m.safe, 1.5);
            toss(w, m, 0.55, 0.8, { x: s.dir * 11, z: 0 });
          }
        }
        if (gone) s.all.splice(s.all.indexOf(o), 1), dropMover(w, o);
      }
      return t >= this.time && !s.all.length;
    },
  },

  river: {
    warn: 4, time: 10,
    start(w) {
      tell(w, 'river', 0, 0, 0, this.warn);
      return { props: w.arena.props.map((p, i) => (p.kind === 'river' ? i : -1)).filter((i) => i >= 0) };
    },
    begin(w, s) {
      const { arena } = w, hot = new Set(s.props.flatMap((index) => cellsOf(arena, arena.props[index])).filter((i) => arena.grass[i]));
      s.hot = hot;
      for (const m of live(w)) {
        if (flying(m) || !hot.has(w.lawn.index(m.x, m.z))) continue;
        // A smoking seat: up and out, two bales stay behind.
        const p = arena.props[s.props.reduce((a, b) => (near(arena.props[a], m) - arena.props[a].rx < near(arena.props[b], m) - arena.props[b].rx ? a : b))], way = Math.sign((m.x - p.x) * Math.sin(p.turn) + (m.z - p.z) * Math.cos(p.turn)) || 1;
        const count = scatter(w, m, 2);
        if (count) emit(w, 'drop', { slot: m.slot, count });
        m.safe = Math.max(m.safe, 1.5);
        toss(w, m, 0.9, 1.8, { x: Math.sin(p.turn) * way * 9, z: Math.cos(p.turn) * way * 9 });
      }
      for (const i of hot) wild(w, i);
      for (const index of s.props) if (setProp(arena, index, true)) emit(w, 'prop', { index, solid: 1, by: -1 });
      tell(w, 'river', 1, 0, 0, this.time);
    },
    run(w, s, t) {
      if (t < this.time) return false;
      const { arena, lawn } = w;
      for (const index of s.props) if (setProp(arena, index, false)) emit(w, 'prop', { index, solid: 0, by: -1 });
      // The banks, one tuft wide on both sides.
      for (const i of s.hot) for (const j of [i - 1, i + 1, i - arena.W, i + arena.W]) if (j >= 0 && j < arena.N && arena.grass[j] && !s.hot.has(j) && !lawn.home[j]) lawn.set(j, GOLDEN, w.t);
      return true;
    },
  },
};

/** Where the next golf ball comes down: every second one close to somebody. */
function target(w, aimed) {
  const m = aimed ? w.rng.pick(live(w)) : null, { arena } = w;
  for (let n = 0; n < 20; n++) {
    const x = m ? m.x + Math.sin(m.yaw) * m.v * 0.9 + w.rng.range(-2.5, 2.5) : w.rng.range(-0.9, 0.9) * (arena.w / 2), z = m ? m.z + Math.cos(m.yaw) * m.v * 0.9 + w.rng.range(-2.5, 2.5) : w.rng.range(-0.9, 0.9) * (arena.h / 2);
    if (distAt(arena, x, z) > 0.6) return { x, z };
  }
  return { x: 0, z: 0 };
}
/** ram() wants somebody who did it. */
const golfer = (o) => ({ slot: -1, value: 0, x: o.x, z: o.z, yaw: 0, type: 0, level: [0, 0, 0, 0, 0], cards: [], revenge: -1, rammed: [], stat: { stolen: 0, rams: 0 } });

/** BOOST goes through hay walls and snowmen. */
function smash(w, { m, at, more }) {
  const { arena } = w, reach = 0.75 + more;
  arena.props.forEach((p, index) => {
    if (!p.solid || (p.kind !== 'hay' && p.kind !== 'snowman') || !at.some((f) => Math.abs(f.x - p.x) <= p.rx + reach && Math.abs(f.z - p.z) <= p.rz + reach)) return;
    setProp(arena, index, false);
    emit(w, 'prop', { index, solid: 0, by: m.slot });
    if (p.kind === 'snowman' && !m.item) {
      m.item = 1 + w.rng.weighted(ITEMS.map((it, i) => [i, it.weight[1]]));
      emit(w, 'item', { slot: m.slot, item: m.item - 1, x: p.x, z: p.z });
    } else for (let k = 0; k < (p.kind === 'hay' ? 3 : 2); k++) spill(w, m, p);
  });
}
/** A bale nobody owned yet. */
function spill(w, m, from) {
  const a = w.rng.range(0, Math.PI * 2), r = w.rng.range(1.5, 3.2), p = { x: from.x + Math.sin(a) * r, z: from.z + Math.cos(a) * r };
  collide(w.arena, p, 0.5);
  w.nextId = (w.nextId + 1) % 128;
  w.loose.push({ id: w.nextId, x: p.x, z: p.z, value: BALE_GRASS, from: m.slot + 1, at: w.t });
  if (w.loose.length > PACK.maxLoose) w.loose.shift();
}
