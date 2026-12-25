// Three fires on the ridge. Stand in the ring to light one, more heroes are faster, a soldier in the ring stops it.
// A fire burns down by itself and soldiers with buckets come for it. All three together have to burn for twenty seconds.
import { dist } from '../../protocol.js';
import { MISSIONS } from '../../data/content.js';
import { addThing, cue, deed, heads, nearestHero, pushHero, say, standing, thingOf } from '../../sim/index.js';
import { gates } from '../ground.js';
import { left, muster } from '../garrison.js';
import { balm, clockTo, done, foesIn, inRing, line, mapOf, tenth } from './kit.js';

const M = MISSIONS.fires, RING = 76, BUCKET = 30;
export const fires = {
  begin(world, goal, map) {
    Object.assign(goal, { fires: map.stops.map((p) => ({ x: p.x, y: p.y, s: 0, v: 0, g: 0, once: 0 })), sent: 0, lit: 0, hold: 0, wet: {} });
    line(world, 'fires', { of: 3 });
  },
  enter(world, goal) { goal.fires.forEach((f) => { f.id = addThing(world, 'fire', f.x, f.y, { v: f.s ? f.v : 0, tag: 'goal' }).id; }); },
  step(world, goal, dt) {
    const map = mapOf(world), n = heads(world), burn = M.burn * [0, 1.5, 1.25, 1.1, 1][n];
    goal.fires.forEach((f, i) => {
      if (!f.g && nearestHero(world, f, 640)) { f.g = 1; muster(world, M.guards[Math.min(2, goal.sent++)], { band: 1 + i, at: f, post: true }); }
      const here = inRing(world, f, RING), foes = foesIn(world, f, RING - 6), thing = thingOf(world, f.id);
      if (!f.s) {
        if (here.length && !foes) {
          f.v = Math.min(1, f.v + (dt * 1000) / M.light[Math.min(4, here.length)]);
          for (const h of here) if (h.act === 'idle' && !h.until && Math.hypot(h.input.x, h.input.y) < 0.15) h.work = world.now; // picture: hands to the wood
          if (f.v >= 1) this.light(world, goal, map, f, i, here);
        } else if (!here.length) f.v = Math.max(0, f.v - dt / 14);
      } else {
        f.v -= (dt * 1000) / burn;
        if (here.length && !foes) f.v = Math.min(1, f.v + dt / 9);
        if (balm(world, f)) f.v = Math.min(1, f.v + 0.3);
        if (goal.doused === i) { f.v -= 0.4; goal.doused = -1; cue(world, 'splat', f, { p: 1 }); this.splash(world, f); }
        if (f.v <= 0) { f.s = 0; f.v = 0; goal.n = goal.fires.filter((x) => x.s).length; line(world, 'fires', { n: goal.n, of: 3 }); say(world, 'thing', { kind: 'fire', what: 'lost', x: f.x, y: f.y }); }
      }
      if (thing) thing.v = f.s ? 0.35 + 0.65 * f.v : f.v * 0.3;
    });
    // Buckets come as long as something burns.
    if (goal.n && world.now > (goal.nextBucket ?? 0)) {
      goal.nextBucket = world.now + 16000;
      const old = goal.fires.filter((f) => f.s).sort((a, b) => a.v - b.v)[0];
      if (goal.lit && left(world, BUCKET) < 4) { goal.jobs[BUCKET] = 'bucket'; muster(world, 0, { band: BUCKET, at: old, kinds: Array(1 + (n > 2 ? 1 : 0)).fill('soldier'), from: gates(world, old, 1, { min: 340, want: 420 }) }); }
    }
    if (goal.text === 'signal') {
      if (goal.n === 3) goal.hold -= dt * 1000;
      world.bar = 100 - (100 * goal.hold) / M.hold;
      if (goal.hold <= 0) return 'won';
    } else world.bar = (goal.fires.reduce((s, f) => s + (f.s ? 1 : f.v), 0) / 3) * 100;
  },
  splash(world, f) {
    const h = standing(world).filter((x) => dist(x, f) < 80).sort((a, b) => dist(a, f) - dist(b, f))[0];
    if (h && h.safeUntil < world.now) { pushHero(world, h, Math.atan2(h.y - f.y, h.x - f.x) || 0, 46); h.deeds.soaked = (h.deeds.soaked ?? 0) + 1; }
  },
  light(world, goal, map, f, i, here) {
    f.s = 1; f.v = 1;
    goal.n = goal.fires.filter((x) => x.s).length;
    cue(world, 'light', f, { p: 7 });
    for (const h of here) deed(world, h, 'fire');
    if (!f.once) {
      f.once = 1;
      muster(world, M.ignite[Math.min(2, goal.lit)], { band: 11 + goal.lit, at: f, sides: 2 });
      goal.lit++;
      say(world, 'wave', { kind: 'alarm' });
      goal.nextBucket = world.now + 9000;
    }
    done(world, f, 'fires');
    if (goal.n === 3) {
      if (!goal.called) { goal.called = 1; muster(world, M.signal, { band: 14, at: f, sides: 3, wait: 1500 }); say(world, 'wave', { kind: 'signal' }); }
      goal.hold = Math.min(M.hold, Math.max(goal.hold || M.hold, M.hold * 0.6));
      line(world, 'signal', { n: 3, of: 3, until: clockTo(world, goal.hold) });
    } else line(world, 'fires', { n: goal.n, of: 3 });
  },
  targets: (world, goal) => goal.fires.map((f) => ({ x: f.x, y: f.y, r: RING, kind: 'fire', lit: !f.s || f.v < 0.3, v: tenth(f.v), thing: f.id })),
  tasks(world, goal) {
    const list = [];
    for (const [i, f] of goal.fires.entries()) {
      if (!f.s) list.push({ key: 'f' + i, kind: 'stand', x: f.x, y: f.y, r: 46, many: true, band: 1 + i });
      else if (goal.n === 3 || f.v < 0.55) list.push({ key: 'f' + i, kind: 'stand', x: f.x, y: f.y, r: 46, extra: goal.n === 3 ? 0 : 200 + f.v * 500 });
    }
    return list;
  },
};
