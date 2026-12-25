// Until Dawn. A bonfire on a crossroads, six minutes of night. Wood lies outside the light. When the fire is dead for twelve seconds, it is over.
import { NOBODY, dist } from '../../protocol.js';
import { BOSSES, FOE_KITS, MISSIONS } from '../../data/content.js';
import { SCALE } from '../../data/tune.js';
import { addThing, addZone, charge, crew, cue, deed, difficulty, heads, random, removeThing, say, spawnFoe, standing, thingOf } from '../../sim/index.js';
import { offer } from '../gifts.js';
import { stage } from '../bosses.js';
import { freeNear } from '../ground.js';
import { muster } from '../garrison.js';
import { balm, comeBack, line, pickUp, tenth } from './kit.js';
import { leaderHp } from './defend.js';

const M = MISSIONS.dawn;
const KINDS = [
  { soldier: 0.72, runner: 0.28 },
  { soldier: 0.5, runner: 0.12, guard: 0.18, drummer: 0.2 },
  { soldier: 0.6, runner: 0.2, guard: 0.2 },
  { soldier: 0.42, runner: 0.12, sapper: 0.16, sharpshooter: 0.18, medic: 0.12 },
  { soldier: 0.55, runner: 0.2, guard: 0.15, outrider: 0.1 },
  { soldier: 1 },
];
export const dawn = {
  begin(world, goal, map) {
    Object.assign(goal, { fuel: M.fuel, watch: -1, dead: 0, night: M.night, spent: 0, piles: [], logs: [], nights: goal.nights ?? 0 });
    goal.prize = null;
    const d = random(world), turn = d() * 6.28;
    for (let i = 0; i < 3; i++) { const a = turn + (i * 6.28) / 3, r = 420 + d() * 90, p = freeNear(world, map.exit.x + Math.cos(a) * r, map.exit.y + Math.sin(a) * r * 0.8); goal.piles.push([Math.round(p.x), Math.round(p.y), 0]); }
    line(world, 'dawn', { n: 0, of: 6, until: world.now + M.night });
    goal.end = world.now + M.night;
  },
  enter(world, goal, map) {
    goal.id = addThing(world, 'fire', map.exit.x, map.exit.y, { v: goal.fuel / 100, tag: 'goal' }).id;
    goal.logs = [];
  },
  step(world, goal, dt) {
    const map = { exit: world.goal.at }, now = world.now, spent = M.night - (goal.end - now), n = heads(world), fire = thingOf(world, goal.id);
    world.dawn = Math.max(0, Math.min(100, (spent / M.night) * 100));
    goal.fuel = Math.max(0, goal.fuel - M.burn[n] * dt);
    if (balm(world, map.exit)) goal.fuel = Math.min(100, goal.fuel + 13);
    if (fire) fire.v = goal.fuel / 100;
    world.bar = goal.fuel;
    const light = M.light + M.perFuel * goal.fuel;
    if (!goal.glow || now > goal.glow) { goal.glow = now + 3900; addZone(world, 'light', map.exit.x, map.exit.y, Math.min(500, light), 4000, { tag: 'light' }); }
    for (const h of standing(world)) if (dist(h, map.exit) < light) h.stamina = Math.min(100, h.stamina + 8 * dt); // warm hands
    // Watches
    const next = M.watches[goal.watch + 1];
    if (next && spent >= next[0]) this.watch(world, goal, map, goal.watch + 1);
    this.wood(world, goal, map);
    if (goal.fuel <= 0) {
      if (!goal.dead) { goal.dead = now; line(world, 'embers', { until: now + M.last }); }
      if (now - goal.dead > M.last) return 'dead';
    } else if (goal.dead) { goal.dead = 0; line(world, 'dawn', { n: goal.watch, of: 6, until: goal.end }); }
    if (spent >= M.night) return 'won';
  },
  watch(world, goal, map, i) {
    goal.watch = i;
    goal.n = i;
    const points = M.watches[i][1], mix = KINDS[i];
    if (i > 0 && i < 5) {
      goal.marks++;
      goal.base = { x: map.exit.x, y: map.exit.y };
      offer(world);
      if (i === 2) for (const h of crew(world)) if (!h.path) h.askPath = true;
      for (const h of crew(world)) { charge(h, 20); if (h.act === 'away') comeBack(world, h); }
      goal.keep = true;
    }
    // One watch comes in portions, always from other sides.
    const parts = i === 0 ? 5 : 4;
    for (let k = 0; k < parts; k++) muster(world, points / parts, { band: 30 + i, at: map.exit, sides: 1 + (k % 2), mix, wait: 1500 + (k * 60000) / parts, pace: 260 });
    if (i === 2) { const p = stage(world, map.exit); goal.queue.push({ k: 'leader', b: 80, x: p.x, y: p.y, at: world.now + 9000, hp: leaderHp(world) }); }
    if (i === 4) {
      const kind = Object.keys(BOSSES).find((k) => BOSSES[k].book === world.run.book), p = stage(world, map.exit), foe = spawnFoe(world, kind, p.x, p.y, { band: 20, hp: Math.round(FOE_KITS[kind].hp * 0.6 * SCALE.boss[heads(world)] * difficulty(world).hp) });
      if (foe) { world.boss = foe.id; say(world, 'boss', { kind, phase: 0, x: Math.round(p.x), y: Math.round(p.y) }); }
    }
    if (i === 5) { goal.first = true; line(world, 'dawn', { n: 5, of: 6, until: goal.end }); }
    say(world, 'wave', { kind: ['watch', 'watch', 'leader', 'watch', 'leader', 'thaw'][i] });
  },
  /** Take a log from a pile, carry or throw it into the ring of the fire. */
  wood(world, goal, map) {
    const now = world.now;
    for (const pile of goal.piles) {
      const at = { x: pile[0], y: pile[1] };
      if (now < pile[2] || world.things.length > 13) continue;
      const h = standing(world).find((x) => !x.carry && x.act !== 'dash' && dist(x, at) < 40);
      if (!h) continue;
      pile[2] = now + 900;
      const log = addThing(world, 'log', at.x, at.y, { tag: 'log' });
      pickUp(world, log, 60);
      say(world, 'thing', { kind: 'log', slot: h.slot, what: 'taken', x: at.x, y: at.y });
    }
    for (const log of world.things.filter((t) => t.kind === 'log')) {
      const flying = world.shots.some((s) => s.thing === log.id);
      if (!flying && log.holder === NOBODY) pickUp(world, log);
      if (flying || dist(log, map.exit) > (log.holder === NOBODY ? 110 : 74)) continue;
      const by = world.heroes[log.holder === NOBODY ? log.by ?? -1 : log.holder];
      removeThing(world, log);
      goal.fuel = Math.min(100, goal.fuel + M.log);
      if (by?.on) deed(world, by, 'log');
      cue(world, 'light', map.exit, { p: 3, who: by?.slot ?? NOBODY });
      say(world, 'thing', { kind: 'log', slot: by?.slot ?? NOBODY, what: 'delivered', x: map.exit.x, y: map.exit.y });
    }
  },
  targets(world, goal) {
    const at = goal.at, low = goal.fuel < 45;
    return [{ x: at.x, y: at.y, r: 96, kind: 'fire', lit: true, v: tenth(goal.fuel / 100), thing: goal.id }, ...goal.piles.map((p) => ({ x: p[0], y: p[1], r: 40, kind: 'wood', lit: low, v: 0 }))];
  },
  tasks(world, goal, map, hero) {
    const at = goal.at;
    if (hero.carry) return [{ key: 'fire', kind: 'bring', x: at.x, y: at.y, r: 60 }];
    const list = [{ key: 'fire', kind: 'hold', x: at.x, y: at.y, r: 190, many: true, extra: 120 }], gone = world.things.filter((t) => t.kind === 'log').length;
    if (goal.fuel + gone * M.log < 62) goal.piles.forEach((p, i) => list.push({ key: 'w' + i, kind: 'take', x: p[0], y: p[1], r: 20, extra: goal.fuel * 3 - 180 }));
    return list;
  },
};
