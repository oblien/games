// Ram Ring. Bato charges at whoever shouted last. Shoves are allowed, leaving the circle is not. Last house standing wins.
import { contest } from '../../data/contests.js';
import { ANIMALS, SHOUT } from '../../data/rules.js';
import { count, free, knock } from '../acts.js';
import { lineUp } from './common.js';
import { face, push, still, tap } from '../bots/steer.js';

const RULE = contest('ring'), LOCK = 420, SCRAPE = 640, SPEED = 9.6;
const bato = (g) => g.m.animals.find((a) => a.kind === 'bato');
const inside = (g, c, b) => !c.data.out.includes(b.id);
const from = (g, b) => Math.hypot(b.x - g.ground.map.floor.x, b.z - g.ground.map.floor.z);
/** The chalk line moves in: 40 cm every second from the fourth on. Nobody waits this one out. */
const radius = (t) => Math.round((RULE.radius - Math.max(0, Math.floor((t - 3000) / 1000)) * 0.4) * 10) / 10;
/** He gets impatient: 1.6 s between two charges, then less and less */
const pause = (g, c) => Math.max(1150, RULE.chargeMs - (g.now - c.t0) * 0.045);

export const ring = {
  id: 'ring',
  enter(g, c) {
    c.data = { r: RULE.radius, target: -1, out: [] };
    c.run = { k: 'wait', at: 0 };
    const { floor } = g.ground.map;
    // Neighbours in the ring belong to different houses
    const order = lineUp(g);
    order.forEach((b, i) => Object.assign(b, g.ground.ring(i, order.length, 0.8)));
    const a = bato(g);
    if (a) Object.assign(a, { x: floor.x, z: floor.z, yaw: 0, mode: 'stare', held: true });
  },
  go(g, c) {
    c.run = { k: 'scrape', at: g.now };
    c.data.target = pick(g, c)?.id ?? -1;
  },
  step(g, c) {
    const a = bato(g), { floor } = g.ground.map, { run } = c, R = radius(g.now - c.t0);
    if (R !== c.data.r) c.data.r = R;
    if (a) {
      a.held = true;
      if (run.k === 'scrape') {
        const t = g.body(c.data.target);
        a.mode = 'scrape';
        if (t && g.now - run.at < LOCK) a.yaw = Math.atan2(t.x - a.x, t.z - a.z);
        if (g.now - run.at >= SCRAPE) {
          run.k = 'charge';
          run.at = Math.round(g.now);
        }
      } else if (run.k === 'charge') {
        a.mode = 'charge';
        const sx = Math.sin(a.yaw), sz = Math.cos(a.yaw);
        a.x += sx * SPEED * g.dt;
        a.z += sz * SPEED * g.dt;
        for (const b of g.m.bodies) {
          if (!inside(g, c, b) || Math.hypot(b.x - a.x, b.z - a.z) > ANIMALS.bato.r + 0.62) continue;
          const side = (b.x - a.x) * sz - (b.z - a.z) * sx, who = g.body(c.data.target);
          if (knock(g, b, sx + sz * side * 0.7, sz - sx * side * 0.7, { why: 'ram', far: 5.2, downMs: 500, sheep: false }) && who && who !== b) count(who, 'ram');
        }
        const d = Math.hypot(a.x - floor.x, a.z - floor.z), leaving = (a.x - floor.x) * sx + (a.z - floor.z) * sz > 0;
        if (g.now - run.at > pause(g, c) - SCRAPE || (d > R - 0.6 && leaving)) {
          run.k = 'scrape';
          run.at = Math.round(g.now);
          c.data.target = pick(g, c)?.id ?? -1;
        }
      }
    }
    for (const b of g.m.bodies) {
      const d = from(g, b);
      if (inside(g, c, b)) {
        if (d < R + 0.15 || b.mode === 'air') continue;
        c.data.out = [...c.data.out, b.id];
        g.emit('contest', { what: 'out', b: b.id, h: b.house });
      } else if (free(b) || b.mode === 'dance') {
        b.mode = 'serve';
        b.until = g.now + 300;
        // Whoever is out stays out and carries water
        if (d < R + 0.7) {
          b.x = floor.x + ((b.x - floor.x) / (d || 1)) * (R + 0.7);
          b.z = floor.z + ((b.z - floor.z) / (d || 1)) * (R + 0.7);
        }
      }
    }
    const left = new Set(g.m.bodies.filter((b) => inside(g, c, b)).map((b) => b.house));
    if (g.m.houses > 1 ? left.size <= 1 : left.size === 0) c.done = true;
  },
  /** Shouts work as always and choose the target. Hands stay empty in the ring. */
  press(g, c, b, verb) {
    if (verb === 'use') return true;
    if (!inside(g, c, b)) return verb !== 'shout';
    if (verb === 'shout' && free(b) && g.now >= b.shoutAt) c.run.last = b.id;
    return false;
  },
  /** Survivors count most, then who stayed longest */
  score: (g, c) => g.m.houseList.slice(0, g.m.houses).map((_, h) => {
    const all = g.m.bodies.filter((b) => b.house === h && !b.temp), alive = all.filter((b) => inside(g, c, b)).length;
    if (g.m.houses === 1) return alive / Math.max(1, all.length);
    return alive ? 100 + alive / all.length : Math.max(-1, ...all.map((b) => c.data.out.indexOf(b.id)));
  }),
  hero: (g, c, h) => g.m.bodies.find((b) => b.house === h && inside(g, c, b)) ?? g.body(c.data.out.filter((id) => g.body(id)?.house === h).at(-1)),
  exit(g) {
    const a = bato(g);
    if (!a) return;
    a.held = false;
    // Whatever he has left for the season is spent
    Object.assign(a, { mode: 'graze', until: g.now + 2500, vx: 0, vz: 0, calmAt: g.now + 6000 });
  },
  bot(g, c, b, mind, L) {
    const { floor } = g.ground.map, a = bato(g), R = c.data.r;
    if (!inside(g, c, b)) {
      const w = Math.atan2(b.x - floor.x, b.z - floor.z) + 0.35;
      return push(b, floor.x + Math.sin(w) * (R + 1.6), floor.z + Math.cos(w) * (R + 1.6), 0.45);
    }
    if (!a) return still(b);
    const sx = Math.sin(a.yaw), sz = Math.cos(a.yaw), dx = b.x - a.x, dz = b.z - a.z, along = dx * sx + dz * sz, aside = dx * sz - dz * sx, d = from(g, b);
    // Not everybody sees every ram coming
    if (mind.ramAt !== c.run.at && c.run.k === 'scrape') {
      mind.ramAt = c.run.at;
      mind.dodge = g.rng.chance(0.3 + L.brake * 0.6);
    }
    const danger = mind.dodge !== false && along > -0.5 && Math.abs(aside) < 1.9 && (c.run.k === 'charge' || g.now - c.run.at > LOCK + L.react * 0.5);
    if (danger) {
      // Out of the line, on the side that is not the edge
      let side = aside >= 0 ? 1 : -1;
      if (Math.hypot(b.x + sz * side * 2 - floor.x, b.z - sx * side * 2 - floor.z) > R - 0.4) side = -side;
      return push(b, b.x + sz * side, b.z - sx * side, 1);
    }
    const rival = g.m.bodies.find((o) => o.house !== b.house && inside(g, c, o) && g.now > o.safeAt && free(o) && Math.hypot(o.x - b.x, o.z - b.z) < 2.3 && from(g, o) > d - 0.3 && from(g, o) > R - 3.1);
    if (rival && g.now >= b.shoveAt && g.now > (mind.ringAt ?? 0)) {
      if (face(b, rival.x, rival.z, 0.93)) {
        mind.ringAt = g.now + 900;
        if (g.rng.chance(L.shove)) return void tap(g, b, 'shove', 300);
      }
      return;
    }
    // Somebody else is between him and me: time to be loud
    const shield = c.run.k === 'scrape' && c.data.target !== b.id && g.m.bodies.some((o) => o.house !== b.house && inside(g, c, o) && Math.hypot(o.x - (a.x + b.x) / 2, o.z - (a.z + b.z) / 2) < 1.4);
    if (shield && g.now >= b.shoutAt && g.rng.chance(0.04 + L.shove * 0.05)) tap(g, b, 'shout', 900);
    if (d > R - 2.2) return push(b, floor.x, floor.z, 0.8 * L.speed);
    // Away from the ram, but never to the edge
    const w = Math.atan2(b.x - floor.x, b.z - floor.z) + 0.55 * mind.side;
    push(b, floor.x + Math.sin(w) * Math.min(3.4, R - 1.6), floor.z + Math.cos(w) * Math.min(3.4, R - 1.6), 0.5 * L.speed);
  },
};
/** Whoever shouted last, otherwise the one he likes least today */
function pick(g, c) {
  const all = g.m.bodies.filter((b) => inside(g, c, b) && b.mode !== 'air'), last = all.find((b) => b.id === c.run.last);
  c.run.last = -1;
  return last ?? (all.length ? g.rng.pick(all) : null);
}
export { SHOUT };
