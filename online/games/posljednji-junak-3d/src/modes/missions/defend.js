// Hold the flag. Four waves along the roads that light up, ten seconds of rest between them, a camp leader in the last one.
import { angleTo, dist } from '../../protocol.js';
import { FOE_KITS, MISSIONS } from '../../data/content.js';
import { SCALE } from '../../data/tune.js';
import { addThing, cue, deed, difficulty, heads, nearestHero, random, say, standing, thingOf } from '../../sim/index.js';
import { freeNear, gates } from '../ground.js';
import { left, muster } from '../garrison.js';
import { balm, clockTo, done, line, mapOf } from './kit.js';

const M = MISSIONS.defend, LAST = 80; // band of the last leader
export const leaderHp = (world) => Math.round(FOE_KITS.leader.hp * SCALE.leader[heads(world)] * difficulty(world).hp);
export const defend = {
  begin(world, goal, map) {
    Object.assign(goal, { flag: 100, wave: 0, rest: world.now + 4500, roads: [], blows: 0 });
    goal.prize = { x: map.exit.x, y: map.exit.y };
    this.call(world, goal, map);
    line(world, 'rest', { n: 0, of: 4, until: clockTo(world, 4500) });
  },
  enter(world, goal, map) {
    goal.id = addThing(world, 'flag', map.exit.x, map.exit.y, { v: goal.flag / 100, tag: 'goal' }).id;
    goal.jobs[1] = goal.jobs[2] = goal.jobs[3] = goal.jobs[4] = 'flag';
  },
  /** Which roads they will take: one, two, two, three */
  call(world, goal, map) { goal.roads = random(world).shuffle(map.stops.map((_, i) => i)).slice(0, [1, 2, 2, 3][goal.wave]); },
  step(world, goal, dt) {
    const map = mapOf(world), now = world.now, flag = thingOf(world, goal.id);
    if (goal.blows) { goal.flag = Math.max(0, goal.flag - goal.blows * M.bite); goal.blows = 0; }
    if (balm(world, map.exit)) goal.flag = Math.min(100, goal.flag + 13);
    // A Kolo around the flag mends it: 30 per ring
    for (const k of world.kolos) if (dist(k, map.exit) < 120) goal.flag = Math.min(100, goal.flag + 6 * dt);
    if (flag) flag.v = goal.flag / 100;
    world.bar = goal.flag;
    if (goal.flag <= 0) return 'lost';
    if (goal.rest) {
      if (now < goal.rest) return;
      goal.rest = 0;
      const doors = goal.roads.map((i) => { const p = map.stops[i]; return nearestHero(world, p, 330) ? gates(world, p, 1)[0] : { x: p.x, y: p.y, a: angleTo(p, map.exit) }; }), band = goal.wave + 1;
      muster(world, M.waves[goal.wave], { band, at: map.exit, from: doors, pace: 420 });
      goal.size = left(world, band);
      goal.born = now;
      if (goal.wave === 3) { const p = freeNear(world, doors[0].x, doors[0].y, 300); goal.queue.push({ k: 'leader', b: LAST, x: p.x, y: p.y, at: now + 6000, hp: leaderHp(world) }); }
      say(world, 'wave', { kind: goal.wave === 3 ? 'leader' : 'alarm' });
      line(world, 'wave', { n: goal.wave + 1, of: 4 });
      return;
    }
    const n = left(world, 1, 2, 3, 4, LAST);
    // The last two may run away, and nobody waits longer than a minute for stragglers.
    if (n > 2 && (now - goal.born < 70000 || n > goal.size * 0.3 || goal.wave === 3)) return;
    if (left(world, LAST)) return;
    goal.wave++;
    goal.n = goal.wave;
    done(world, map.exit, 'wave');
    if (goal.wave === 4) return 'won';
    this.call(world, goal, map);
    goal.rest = now + M.rest;
    line(world, 'rest', { n: goal.wave, of: 4, until: clockTo(world, M.rest) });
  },
  recover(world, goal) { goal.flag = Math.max(50, goal.flag); goal.blows = 0; },
  targets(world, goal, map) {
    const list = [{ x: map.exit.x, y: map.exit.y, r: 90, kind: 'flag', lit: true, v: Math.round(goal.flag / 5) / 20, thing: goal.id }];
    if (goal.rest || world.now - goal.born < 9000) for (const i of goal.roads) list.push({ x: map.stops[i].x, y: map.stops[i].y, r: 60, kind: 'road', lit: true, v: 0 });
    return list;
  },
  tasks(world, goal, map, hero) {
    // Between the waves they wait on the side the next one comes from.
    const road = map.stops[goal.roads[hero.slot % (goal.roads.length || 1)] ?? 0], a = angleTo(map.exit, road);
    return [{ key: 'flag', kind: 'hold', x: map.exit.x + Math.cos(a) * 95, y: map.exit.y + Math.sin(a) * 95, r: goal.rest ? 50 : 210, many: true }];
  },
};
export const watch = { cue, deed, standing };
