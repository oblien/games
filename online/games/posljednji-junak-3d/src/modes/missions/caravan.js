// The last caravan. The cart walks its road while nobody bars it. Three ambushes, two mud holes (Heave!), cheese that rolls away.
import { NOBODY, angleTo, dist, turn } from '../../protocol.js';
import { MISSIONS } from '../../data/content.js';
import { addThing, cue, deed, heads, random, removeThing, say, standing, thingOf } from '../../sim/index.js';
import { along, freeNear, gates, lineLength } from '../ground.js';
import { left, muster } from '../garrison.js';
import { balm, done, foesIn, inRing, line, mapOf, pickUp, pulls } from './kit.js';

const M = MISSIONS.caravan, EVERY = 1250, WINDOW = 250;
const HOLES = [0.33, 0.64], TRAPS = [0.17, 0.46, 0.8]; // shares of the road
export const caravan = {
  begin(world, goal, map) {
    Object.assign(goal, { way: 0, long: Math.round(lineLength(map.stops)), food: 100, trap: 0, hole: 0, stuck: 0, heave: 0, pulse: 0, cheese: null, blows: 0 });
    goal.prize = { x: map.stops[0].x, y: map.stops[0].y };
    line(world, 'caravan', { of: 100 });
    muster(world, M.start, { band: 1, at: along(map.stops, 260), sides: 2, wait: 1200 });
    goal.jobs[1] = 'cart';
  },
  enter(world, goal, map) {
    const p = along(map.stops, goal.way);
    goal.id = addThing(world, 'cart', p.x, p.y, { v: goal.food / 100, a: p.a, tag: 'goal' }).id;
    if (goal.cheese) goal.cheese.id = addThing(world, 'cheese', goal.cheese.x, goal.cheese.y, { tag: 'cheese' }).id;
    goal.pulse = 0;
  },
  step(world, goal, dt) {
    const map = mapOf(world), cart = thingOf(world, goal.id), now = world.now, share = goal.way / goal.long;
    if (!cart) return;
    const p = along(map.stops, goal.way);
    Object.assign(cart, { x: p.x, y: p.y, a: p.a, v: goal.food / 100 });
    goal.prize.x = Math.round(p.x); goal.prize.y = Math.round(p.y);
    if (goal.trap < 3 && share >= TRAPS[goal.trap]) {
      const band = 11 + goal.trap;
      goal.jobs[band] = 'cart';
      // From both sides, half of them a little later
      const doors = gates(world, p, 3, { min: 320, want: 400 });
      muster(world, M.ambush[goal.trap] * 0.6, { band, at: p, from: doors.slice(0, 2) });
      muster(world, M.ambush[goal.trap] * 0.4, { band, at: p, from: doors.slice(-1), wait: 5200 });
      goal.trap++;
      line(world, 'ambush', { n: Math.round(share * 100), of: 100 });
      say(world, 'wave', { kind: 'ambush' });
      this.roll(world, goal, p);
    }
    if (goal.text === 'ambush' && left(world, 11, 12, 13) <= Math.max(2, heads(world))) { done(world, p, 'ambush'); line(world, 'caravan', { n: Math.round(share * 100), of: 100 }); }
    if (goal.blows) { goal.food = Math.max(0, goal.food - goal.blows * M.bite); goal.blows = 0; }
    if (balm(world, p)) goal.food = Math.min(100, goal.food + 13);
    this.wheel(world, goal, p);
    if (goal.food <= 0) return 'lost';
    if (goal.stuck) return this.mud(world, goal, p);
    if (goal.hole < 2 && share >= HOLES[goal.hole]) {
      const band = 14 + goal.hole;
      goal.jobs[band] = 'cart';
      Object.assign(goal, { stuck: 1, heave: 0, pulse: now + 2600, pulled: 0 });
      muster(world, M.mud[goal.hole], { band, at: p, sides: 1 });
      line(world, 'heave', { n: 0, of: M.heaves });
      cue(world, 'wall', p, { p: 5 });
      return;
    }
    const block = foesIn(world, p, M.halt), near = inRing(world, p, M.near);
    if (!block && near.length) {
      const push = near.filter((h) => dist(h, p) < 92 && Math.abs(turn(p.a, angleTo(p, h))) > 1.25 && !h.carry);
      goal.way = Math.min(goal.long, goal.way + M.speed[Math.min(4, push.length)] * dt);
      goal.push = push.length;
    } else goal.push = 0;
    const n = Math.floor((goal.way / goal.long) * 20) * 5;
    if (goal.text === 'caravan' && n !== goal.n) goal.n = n;
    world.bar = goal.food;
    if (goal.way >= goal.long) return 'won';
  },
  /** Everybody presses Strike on the same pulse. Good when more than half of those at the cart are on time. */
  mud(world, goal, p) {
    const now = world.now, here = standing(world).filter((h) => dist(h, p) < 135);
    world.bar = goal.food;
    pulls(world, p, 135, (h, at) => { if (Math.abs(at - goal.pulse) <= WINDOW) goal.pulled |= 1 << h.slot; });
    if (now < goal.pulse + WINDOW + 30) return;
    const on = here.filter((h) => goal.pulled & (1 << h.slot));
    if (on.length && on.length >= Math.ceil(here.length * 0.6)) {
      goal.heave++;
      goal.n = goal.heave;
      for (const h of on) deed(world, h, 'heave');
      say(world, 'heave', { good: goal.heave, of: M.heaves });
      cue(world, 'clap', p, { p: 7 });
      goal.way = Math.min(goal.long, goal.way + 9);
      if (goal.heave >= M.heaves) {
        goal.stuck = 0;
        goal.hole++;
        this.roll(world, goal, p);
        done(world, p, 'heave');
        line(world, 'caravan', { n: Math.round((goal.way / goal.long) * 100), of: 100 });
        return;
      }
    } else if (here.length && on.length) cue(world, 'wall', p, { p: 1 });
    goal.pulled = 0;
    goal.pulse += EVERY;
    if (goal.pulse < now) goal.pulse = now + EVERY;
    cue(world, 'clap', p, { p: goal.heave });
  },
  /** A wheel of cheese rolls off the cart. */
  roll(world, goal, p) {
    if (goal.cheese) return;
    const a = p.a + Math.PI * (0.5 + random(world)()), to = freeNear(world, p.x + Math.cos(a) * 210, p.y + Math.sin(a) * 210);
    goal.cheese = { x: Math.round(p.x), y: Math.round(p.y), tx: Math.round(to.x), ty: Math.round(to.y), id: addThing(world, 'cheese', p.x, p.y, { tag: 'cheese' }).id };
  },
  wheel(world, goal, p) {
    const c = goal.cheese, thing = c && thingOf(world, c.id);
    if (!thing) { goal.cheese = null; return; }
    if (thing.holder === NOBODY && c.tx !== undefined) {
      const d = Math.hypot(c.tx - thing.x, c.ty - thing.y), v = Math.min(d, 2.6);
      if (d < 4) { delete c.tx; delete c.ty; } else { thing.x += ((c.tx - thing.x) / d) * v; thing.y += ((c.ty - thing.y) / d) * v; thing.a = Math.atan2(c.ty - thing.y, c.tx - thing.x); }
    }
    c.x = Math.round(thing.x); c.y = Math.round(thing.y);
    const h = c.tx === undefined ? pickUp(world, thing) : null;
    if (h) say(world, 'thing', { kind: 'cheese', slot: h.slot, what: 'taken' });
    if (thing.holder !== NOBODY && dist(world.heroes[thing.holder], p) < 74) {
      const hero = world.heroes[thing.holder];
      goal.food = Math.min(100, goal.food + 5);
      hero.deeds.cheese = (hero.deeds.cheese ?? 0) + 1;
      say(world, 'thing', { kind: 'cheese', slot: hero.slot, what: 'delivered', x: c.x, y: c.y });
      removeThing(world, thing);
      goal.cheese = null;
    }
  },
  recover(world, goal) { goal.food = Math.max(50, goal.food); goal.blows = 0; },
  targets(world, goal, map) {
    const list = [{ x: map.stops[0].x, y: map.stops[0].y, r: 90, kind: 'cart', lit: true, v: Math.round(goal.food / 5) / 20, thing: goal.id }, { x: map.exit.x, y: map.exit.y, r: 70, kind: 'home', lit: false, v: 0 }];
    if (goal.cheese) list.push({ x: goal.cheese.tx ?? 0, y: goal.cheese.ty ?? 0, r: 30, kind: 'wood', lit: false, v: 0, thing: goal.cheese.id });
    return list;
  },
  tasks(world, goal, map, hero) {
    const p = goal.prize, a = along(map.stops, goal.way).a;
    if (hero.carry) return [{ key: 'cheese', kind: 'bring', x: p.x, y: p.y, r: 50 }];
    if (goal.stuck) return [{ key: 'mud', kind: 'heave', x: p.x, y: p.y, r: 96, at: goal.pulse, many: true }];
    const list = [{ key: 'push', kind: 'stand', x: p.x - Math.cos(a) * 52, y: p.y - Math.sin(a) * 52, r: 30, many: true }];
    if (goal.cheese && goal.cheese.tx === undefined && !foesIn(world, goal.cheese, 160)) list.push({ key: 'wheel', kind: 'take', x: goal.cheese.x, y: goal.cheese.y, r: 16, extra: 60 });
    return list;
  },
};
