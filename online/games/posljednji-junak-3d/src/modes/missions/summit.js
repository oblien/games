// The finale. A fight in the field, two camps with a leader each, together or split, then the boss on his own ground.
import { dist } from '../../protocol.js';
import { BOSSES, FOE_KITS, MISSIONS } from '../../data/content.js';
import { SCALE } from '../../data/tune.js';
import { crew, cue, deed, difficulty, heads, nearestHero, say, spawnFoe } from '../../sim/index.js';
import { stage } from '../bosses.js';
import { left, muster } from '../garrison.js';
import { leaderHp } from './defend.js';
import { done, line, mapOf, middle } from './kit.js';

const M = MISSIONS.summit, SPLIT = 40000;
export const bossOf = (book) => Object.keys(BOSSES).find((k) => BOSSES[k].book === book) ?? 'commander';
export const summit = {
  begin(world, goal, map) {
    Object.assign(goal, { camps: [0, 0], taken: [0, 0], foe: bossOf(world.run.book), out: 0 });
    line(world, 'camps', { of: 2 });
    muster(world, M.field, { band: 1, at: map.start, sides: 2, wait: 1000 });
    say(world, 'wave', { kind: 'watch' });
  },
  enter() {},
  step(world, goal) {
    const map = mapOf(world), now = world.now;
    if (!goal.out) {
      [0, 1].forEach((i) => {
        const at = map.stops[i], chief = 11 + i, band = 2 + i;
        if (!goal.camps[i] && nearestHero(world, at, 640)) {
          goal.camps[i] = 1;
          muster(world, M.camps[i], { band, at, post: true });
          goal.posts[chief] = [at.x, at.y];
          goal.queue.push({ k: 'leader', b: chief, x: at.x, y: at.y, at: now, hp: leaderHp(world) });
        }
        if (goal.camps[i] === 1 && !left(world, chief)) {
          goal.camps[i] = 2;
          goal.taken[i] = now;
          goal.n = goal.camps.filter((c) => c === 2).length;
          done(world, at, 'camps');
          // Two camps at the same time is the brave way.
          if (goal.n === 2 && Math.abs(goal.taken[0] - goal.taken[1]) < SPLIT) for (const h of crew(world)) deed(world, h, 'split');
          line(world, 'camps', { n: goal.n, of: 2 });
        }
      });
      const chiefs = world.foes.filter((f) => f.kind === 'leader');
      world.bar = goal.n * 50 + (chiefs.length ? (1 - chiefs.reduce((n, f) => n + f.hp / f.hpMax, 0) / chiefs.length) * 50 / (2 - Math.min(1, goal.n)) : 0);
      if (goal.n === 2 && !goal.out) this.boss(world, goal, map);
      return;
    }
    const foe = world.foes.find((f) => f.kind === goal.foe);
    if (foe) { world.bar = (foe.hp / foe.hpMax) * 100; return; }
    if (!goal.queue.some((r) => r.k === goal.foe)) return 'won';
  },
  boss(world, goal, map) {
    const at = stage(world, map.stops[2]), hp = Math.round(FOE_KITS[goal.foe].hp * SCALE.boss[heads(world)] * (1 + 0.08 * world.run.book) * difficulty(world).hp);
    goal.out = 1;
    // The field is his: old stragglers go home.
    world.foes = world.foes.filter((f) => dist(f, middle(world)) < 420);
    const foe = spawnFoe(world, goal.foe, at.x, at.y, { band: 20, hp });
    world.boss = foe?.id ?? 0;
    if (!foe) goal.queue.push({ k: goal.foe, b: 20, x: at.x, y: at.y, at: world.now, hp });
    muster(world, M.phase, { band: 21, at: map.stops[2], sides: 2 });
    line(world, 'boss', { n: 0, of: 1 });
    say(world, 'boss', { kind: goal.foe, phase: 0, x: Math.round(at.x), y: Math.round(at.y) });
    say(world, 'wave', { kind: 'leader' });
    cue(world, 'horn', at);
  },
  targets(world, goal, map) {
    if (goal.out) return [{ x: map.stops[2].x, y: map.stops[2].y, r: 90, kind: 'leader', lit: true, v: 0 }];
    return [0, 1].filter((i) => goal.camps[i] < 2).map((i) => ({ x: map.stops[i].x, y: map.stops[i].y, r: 90, kind: 'leader', lit: true, v: 0 }));
  },
  tasks(world, goal, map) {
    if (goal.out) { const f = world.foes.find((x) => x.kind === goal.foe); return f ? [{ key: 'boss', kind: 'chase', foe: f.id, x: f.x, y: f.y, r: 80, many: true }] : []; }
    return [0, 1].filter((i) => goal.camps[i] < 2).map((i) => { const f = world.foes.find((x) => x.band === 11 + i); return f ? { key: 'c' + i, kind: 'chase', foe: f.id, x: f.x, y: f.y, r: 80, many: true, band: 2 + i } : { key: 'c' + i, kind: 'hold', x: map.stops[i].x, y: map.stops[i].y, r: 80, many: true }; });
  },
};
