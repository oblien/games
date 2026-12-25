// Three scouts sit in cages. Break the lock, and the scout follows whoever freed him. Then everybody through the pass.
import { NOBODY, angleTo, dist } from '../../protocol.js';
import { MISSIONS } from '../../data/content.js';
import { HERO } from '../../data/tune.js';
import { addThing, crew, cue, deed, nearestHero, say, standing, thingOf } from '../../sim/index.js';
import { freeNear, gates, way } from '../ground.js';
import { left, muster } from '../garrison.js';
import { chops, done, foesIn, inRing, line, mapOf, tenth } from './kit.js';

const M = MISSIONS.scouts, PASS = 112;
// scout.s: 0 in the cage, 1 free, 2 sits on the ground, 3 home. v = lock (cage) or strength (free), o = whom he follows
export const scouts = {
  begin(world, goal, map) {
    Object.assign(goal, { scouts: map.stops.map((p) => ({ x: p.x, y: p.y, s: 0, v: 1, o: -1, g: 0 })), sent: 0, freed: 0, pass: 0 });
    line(world, 'scouts', { of: 3 });
  },
  enter(world, goal, map) {
    goal.scouts.forEach((s, i) => {
      s.cage = addThing(world, 'cage', map.stops[i].x, map.stops[i].y, { v: s.s ? 0 : s.v, tag: 'goal' }).id;
      if (s.s < 3) s.id = addThing(world, 'scout', s.x, s.y, { v: s.s === 1 ? s.v : 1, tag: 'scout' }).id;
    });
  },
  step(world, goal, dt) {
    const map = mapOf(world);
    goal.scouts.forEach((s, i) => {
      const stop = map.stops[i], cage = thingOf(world, s.cage), thing = thingOf(world, s.id);
      if (!s.g && nearestHero(world, stop, 640)) { s.g = 1; muster(world, M.guards[Math.min(2, goal.sent++)], { band: 1 + i, at: stop, post: true }); }
      if (s.s === 0) {
        chops(world, stop, 26, (h, damage) => { s.v = Math.max(0, s.v - damage / M.cage); cue(world, 'block', stop, { who: h.slot, a: angleTo(h, stop) }); if (s.v <= 0 && s.s === 0) this.free(world, goal, s, i, h); });
        if (cage) cage.v = s.s ? 0 : s.v;
        return;
      }
      if (!thing || s.s === 3) return;
      this.follow(world, goal, s, thing, map, dt);
    });
    if (goal.freed === 3 && !goal.pass) {
      goal.pass = 1;
      const doors = gates(world, map.exit, 2, { min: 320, want: 200 });
      muster(world, M.pass * 0.6, { band: 15, at: map.exit, from: doors });
      muster(world, M.pass * 0.4, { band: 15, at: map.exit, sides: 1, wait: 9000 });
      say(world, 'wave', { kind: 'reinforcements' });
      line(world, 'pass', { n: goal.scouts.filter((s) => s.s === 3).length, of: 3 });
    }
    const home = goal.scouts.filter((s) => s.s === 3).length;
    world.bar = goal.pass ? (home / 3) * 100 : ((goal.freed + goal.scouts.reduce((n, s) => n + (s.s ? 0 : 1 - s.v), 0)) / 3) * 100;
    if (home === 3) return 'won';
  },
  free(world, goal, s, i, hero) {
    Object.assign(s, { s: 1, v: 1, o: hero.slot });
    goal.freed++;
    goal.n = goal.freed;
    deed(world, hero, 'freed');
    cue(world, 'pick', s, { who: hero.slot });
    say(world, 'thing', { kind: 'scout', slot: hero.slot, what: 'taken', x: s.x, y: s.y });
    done(world, s, 'scouts');
    line(world, 'scouts', { n: goal.freed, of: 3 });
    if (goal.freed < 3) { muster(world, M.more, { band: 10 + goal.freed, at: s, sides: 1 }); say(world, 'wave', { kind: 'reinforcements' }); }
  },
  follow(world, goal, s, thing, map, dt) {
    if (s.s === 1) {
      let owner = world.heroes[s.o];
      if (!owner?.on || owner.hp <= 0 || owner.act === 'away') owner = standing(world).sort((a, b) => dist(a, thing) - dist(b, thing))[0];
      // He keeps a step behind and walks home by himself when the pass is near.
      const atPass = dist(thing, map.exit) < 260 && goal.freed === 3, to = atPass ? map.exit : owner, keep = atPass ? 20 : 38 + (s.id % 3) * 16;
      if (to) {
        const d = dist(thing, to), v = d > keep ? Math.min(200, 60 + (d - keep) * 2.2) : 0;
        if (v) { const g = way(world, thing, to, 12), a = angleTo(thing, g), k = Math.min(1, (v * dt) / (dist(thing, g) || 1)); thing.x += (g.x - thing.x) * k; thing.y += (g.y - thing.y) * k; thing.a = a; }
      }
      const near = world.foes.filter((f) => f.hp > 0 && f.state !== 'stun' && f.state !== 'broken' && dist(f, thing) < 48).length;
      s.v = Math.min(1, s.v + dt * 0.03 - Math.min(3, near) * 0.05 * dt);
      if (s.v <= 0) { Object.assign(s, { s: 2, v: 0, up: 0 }); cue(world, 'down', thing); say(world, 'thing', { kind: 'scout', what: 'lost', x: Math.round(thing.x), y: Math.round(thing.y) }); }
      else if (dist(thing, map.exit) < PASS && !foesIn(world, map.exit, 120)) {
        s.s = 3;
        goal.n = goal.scouts.filter((x) => x.s === 3).length;
        if (owner?.on) deed(world, owner, 'home');
        say(world, 'thing', { kind: 'scout', slot: owner?.slot ?? NOBODY, what: 'delivered', x: map.exit.x, y: map.exit.y });
        cue(world, 'up', thing);
        done(world, map.exit, 'pass');
        const p = freeNear(world, map.exit.x + (s.id % 3 - 1) * 40, map.exit.y + 30);
        thing.x = p.x; thing.y = p.y;
      }
    } else if (s.s === 2) {
      const help = inRing(world, thing, 60).filter((h) => Math.hypot(h.input.x, h.input.y) < 0.2);
      s.up = help.length ? (s.up ?? 0) + dt * help.length : Math.max(0, (s.up ?? 0) - dt);
      if (s.up >= 1.6) { Object.assign(s, { s: 1, v: 0.7, o: help[0].slot }); deed(world, help[0], 'raised'); cue(world, 'up', thing, { who: help[0].slot }); }
    }
    thing.v = s.s === 2 ? 0 : Math.max(0.05, s.v);
    s.x = Math.round(thing.x); s.y = Math.round(thing.y);
  },
  targets(world, goal, map) {
    const list = goal.scouts.map((s, i) => ({ x: map.stops[i].x, y: map.stops[i].y, r: 62, kind: 'scout', lit: s.s === 0 || s.s === 2, v: s.s === 0 ? tenth(1 - s.v) : 1, thing: s.s ? s.id : s.cage })).filter((t, i) => goal.scouts[i].s < 3);
    list.push({ x: map.exit.x, y: map.exit.y, r: PASS, kind: 'home', lit: goal.freed === 3, v: 0 });
    return list;
  },
  tasks(world, goal, map, hero) {
    const list = [];
    goal.scouts.forEach((s, i) => {
      if (s.s === 0) list.push({ key: 's' + i, kind: 'hit', x: map.stops[i].x, y: map.stops[i].y, r: 26, many: true, band: 1 + i });
      if (s.s === 2) list.push({ key: 'r' + i, kind: 'stand', x: s.x, y: s.y, r: 40, extra: -200 });
    });
    if (goal.freed === 3) list.push({ key: 'pass', kind: 'hold', x: map.exit.x, y: map.exit.y, r: 70, many: true });
    return list;
  },
};
export const kin = { crew, HERO, left };
