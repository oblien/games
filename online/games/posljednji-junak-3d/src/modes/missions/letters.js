// Letters for the tower. Three guarded letters are carried home. Every delivery rings the alarm, after two an outrider snatches the third. Then the yard has to hold.
import { NOBODY, dist } from '../../protocol.js';
import { MISSIONS } from '../../data/content.js';
import { addThing, deed, nearestHero, removeThing, say, thingOf } from '../../sim/index.js';
import { left, muster } from '../garrison.js';
import { done, inRing, line, mapOf, middle, pickUp, clockTo } from './kit.js';

const M = MISSIONS.letters, HOME = 96, YARD = 190, THIEF = 9;
// letter.s: 0 waits at its place, 1 lies somewhere, 2 carried, 3 delivered
export const letters = {
  begin(world, goal, map) {
    Object.assign(goal, { letters: map.stops.map((p) => ({ x: p.x, y: p.y, s: 0, g: 0 })), sent: 0, loot: -1, theft: 0, hold: 0 });
    line(world, 'letters', { of: 3 });
  },
  enter(world, goal) {
    goal.loot = -1;
    goal.letters.forEach((l) => { if (l.s < 3) { l.id = addThing(world, 'letter', l.x, l.y, { tag: 'letter' }).id; if (l.s === 2) l.s = 1; } });
  },
  step(world, goal, dt) {
    const map = mapOf(world), now = world.now;
    goal.letters.forEach((l, i) => {
      if (l.s === 3) return;
      if (!l.g && nearestHero(world, map.stops[i], 640)) { l.g = 1; muster(world, M.guards[Math.min(2, goal.sent++)], { band: 1 + i, at: map.stops[i], post: true }); }
      const thing = thingOf(world, l.id);
      if (!thing) return;
      l.x = Math.round(thing.x); l.y = Math.round(thing.y);
      if (goal.loot === i) return;
      if (thing.holder === NOBODY) {
        if (l.s === 2) { l.s = 1; if (!world.shots.some((s) => s.thing === thing.id)) say(world, 'thing', { kind: 'letter', what: 'lost', x: l.x, y: l.y }); }
        const h = pickUp(world, thing);
        if (h) { l.s = 2; say(world, 'thing', { kind: 'letter', slot: h.slot, what: 'taken', x: l.x, y: l.y }); }
        return;
      }
      l.s = 2;
      const h = world.heroes[thing.holder];
      if (dist(h, map.exit) < HOME) this.deliver(world, goal, map, l, h);
    });
    this.steal(world, goal, map);
    if (goal.n === 3) {
      if (inRing(world, map.exit, YARD).length) goal.hold -= dt * 1000;
      const until = inRing(world, map.exit, YARD).length ? clockTo(world, goal.hold) : 0;
      if (!goal.until !== !until || Math.abs(goal.until - until) > 400) goal.until = until;
      world.bar = 100 - (100 * goal.hold) / M.hold;
      if (goal.hold <= 0) return 'won';
    } else world.bar = (goal.n / 3) * 100;
  },
  deliver(world, goal, map, l, hero) {
    l.s = 3;
    removeThing(world, thingOf(world, l.id));
    goal.n++;
    deed(world, hero, 'delivered');
    const pass = goal.pass;
    if (pass && pass.from !== hero.slot && world.now - pass.at < 9000 && world.heroes[pass.from]?.on) deed(world, world.heroes[pass.from], 'pass');
    goal.pass = null;
    say(world, 'thing', { kind: 'letter', slot: hero.slot, what: 'delivered', x: map.exit.x, y: map.exit.y });
    done(world, map.exit);
    if (goal.n < 3) {
      muster(world, M.alarms[goal.n - 1], { band: 10 + goal.n, at: map.exit, sides: 2 });
      say(world, 'wave', { kind: 'alarm' });
      if (goal.n === 2) goal.theft = world.now + 3000;
      return;
    }
    goal.hold = M.hold;
    line(world, 'yard', { n: 3, of: 3, until: clockTo(world, M.hold) });
    for (let i = 0; i < 4; i++) muster(world, M.yard / 4, { band: 13, at: map.exit, sides: i % 2 ? 1 : 2, wait: i * 5200 });
    say(world, 'wave', { kind: 'alarm' });
  },
  /** After two deliveries an outrider takes the last letter, if nobody holds it, and laps the road with it. */
  steal(world, goal, map) {
    const i = goal.letters.findIndex((l) => l.s < 3), l = goal.letters[i];
    if (goal.n !== 2 || !l) return;
    const thief = world.foes.find((f) => f.band === THIEF && f.hp > 0), coming = left(world, THIEF) > 0, thing = thingOf(world, l.id);
    if (goal.theft && world.now > goal.theft && l.s < 2 && thing.holder === NOBODY && !coming) {
      goal.theft = 0;
      goal.jobs[THIEF] = 'thief';
      muster(world, 0, { band: THIEF, at: l, kinds: ['outrider'], sides: 1 });
    }
    if (goal.loot === i) {
      if (thief) { thing.x = thief.x; thing.y = thief.y; thing.freeAt = world.now + 250; return; }
      goal.loot = -1;
      l.s = 1;
      thing.freeAt = world.now + 250;
      line(world, 'letters', { n: goal.n, of: 3 });
      return;
    }
    if (thief && l.s < 2 && thing.holder === NOBODY && thing.freeAt <= world.now && dist(thief, thing) < 34) {
      goal.loot = i;
      thief.memo.far = undefined;
      line(world, 'snatched', { n: goal.n, of: 3 });
      say(world, 'thing', { kind: 'letter', what: 'stolen', x: l.x, y: l.y });
    }
    if (thief && l.s === 2) delete goal.jobs[THIEF]; // too late, now he is just an outrider
  },
  targets(world, goal, map) {
    const list = goal.letters.filter((l) => l.s < 3).map((l) => ({ x: l.s ? l.x : map.stops[goal.letters.indexOf(l)].x, y: l.s ? l.y : map.stops[goal.letters.indexOf(l)].y, r: 59, kind: 'letter', lit: l.s !== 2, v: 0, thing: l.id }));
    // Positions of a moving letter come from the snapshot, shared state only tells which thing to follow.
    for (const t of list) { const l = goal.letters.find((x) => x.id === t.thing); if (l.s === 2 || goal.loot >= 0) { t.x = map.exit.x; t.y = map.exit.y; } }
    list.push({ x: map.exit.x, y: map.exit.y, r: goal.n === 3 ? YARD : HOME, kind: 'home', lit: goal.n === 3 || goal.letters.some((l) => l.s === 2), v: 0 });
    return list;
  },
  tasks(world, goal, map, hero) {
    if (goal.n === 3) return [{ key: 'yard', kind: 'hold', x: map.exit.x, y: map.exit.y, r: 130 }];
    if (hero.carry) return [{ key: 'home', kind: 'bring', x: map.exit.x, y: map.exit.y, r: 60 }];
    const list = [], thief = goal.loot >= 0 && world.foes.find((f) => f.band === THIEF);
    if (thief) list.push({ key: 'thief', kind: 'chase', foe: thief.id, x: thief.x, y: thief.y, r: 40, many: true });
    goal.letters.forEach((l, i) => {
      if (l.s < 2 && goal.loot !== i) list.push({ key: 'l' + i, kind: 'take', x: l.x, y: l.y, r: 16, band: 1 + i });
      if (l.s === 2) { const h = world.heroes[thingOf(world, l.id)?.holder]; if (h) list.push({ key: 'c' + i, kind: 'escort', x: h.x, y: h.y, r: 90, extra: 260 }); }
    });
    return list.length ? list : [{ key: 'home', kind: 'hold', x: map.exit.x, y: map.exit.y, r: 160 }];
  },
};
export { middle };
