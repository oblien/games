// What package "modes" may rely on while package "core" replaces the insides of src/sim. Fixed: core keeps it green, nobody loosens it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HEROES, angleTo } from '../src/protocol.js';
import * as sim from '../src/sim/index.js';
import { CARRY, CROWD, TOGETHER } from '../src/data/tune.js';
import { FOE_KITS } from '../src/data/content.js';

/** Open ground without a script. heroes stand on the given points, all moved by the rules. */
export function field(points, place = 'camp') {
  const world = sim.createWorld({ seed: 3, now: 1000 }), log = [];
  world.run = { difficulty: 'company' };
  points.forEach((p, i) => { sim.fillSlot(world, i, { seat: 's' + i, name: 'N' + i, bot: true }); sim.dress(world, world.heroes[i], HEROES[i]); });
  sim.enterPlace(world, place, points);
  const hooks = { beaten: (w, foe, by, how) => log.push(['beaten', foe.kind, by, how]), caught: (w, thing, hero) => log.push(['caught', hero.slot]), landed: (w, shot) => log.push(['landed', shot.kind]), full: (w, zone) => log.push(['full', zone.kind]), out: (w, hero, how) => log.push(['out', hero.slot, how]) };
  const run = (ms, each) => { for (const end = world.now + ms; world.now < end;) { world.now += 1000 / 60; each?.(); sim.stepWorld(world, 1 / 60, hooks); } };
  const press = (slot, name, a = 0) => sim.pressHero(world, world.heroes[slot], name, { t: world.now, a, v: world.now });
  return { world, log, hooks, run, press };
}
const calm = (world) => { for (const h of world.heroes) h.safeUntil = 0; };

test('a melee wind-up lands after its warning time and can be parried', () => {
  const f = field([{ x: 200, y: 200 }]), hero = f.world.heroes[0], foe = sim.spawnFoe(f.world, 'soldier', 235, 200);
  calm(f.world);
  sim.foeWind(f.world, foe, angleTo(foe, hero));
  assert.equal(foe.state, 'wind');
  f.run(FOE_KITS.soldier.warn - 60);
  assert.equal(hero.hp, hero.hpMax, 'nothing happens before contact');
  f.press(0, 'parry', 0);
  f.run(120);
  assert.equal(hero.hp, hero.hpMax);
  assert.equal(foe.state, 'stun');
  f.run(3000);
  calm(f.world);
  sim.foeWind(f.world, foe, angleTo(foe, hero));
  f.run(FOE_KITS.soldier.warn + 60);
  assert.ok(hero.hp < hero.hpMax, 'without parry it hurts');
});
test('rush, ball and bomb reach a hero who stands still', () => {
  for (const [kind, start] of [['outrider', (w, foe, h) => sim.foeWind(w, foe, angleTo(foe, h))], ['sharpshooter', (w, foe, h) => sim.foeShoot(w, foe, angleTo(foe, h))], ['sapper', (w, foe, h) => sim.foeBomb(w, foe, h.x, h.y)]]) {
    const f = field([{ x: 100, y: 220 }]), hero = f.world.heroes[0], foe = sim.spawnFoe(f.world, kind, 230, 220);
    calm(f.world);
    start(f.world, foe, hero);
    f.run(FOE_KITS[kind].warn - 60);
    assert.equal(hero.hp, hero.hpMax, kind + ' warns first');
    f.run(1200);
    assert.ok(hero.hp < hero.hpMax, kind + ' lands');
  }
});
test('two parries break the golden guard, one does not', () => {
  for (const both of [true, false]) {
    const f = field([{ x: 180, y: 180 }, { x: 180, y: 240 }]), foe = sim.spawnFoe(f.world, 'leader', 250, 210);
    calm(f.world);
    sim.foeGold(f.world, foe, Math.PI);
    f.run(TOGETHER.contact - 80);
    f.press(0, 'parry', angleTo(f.world.heroes[0], foe));
    if (both) f.press(1, 'parry', angleTo(f.world.heroes[1], foe));
    f.run(140);
    assert.equal(foe.state === 'broken', both);
    assert.equal(f.world.said.some(([name]) => name === 'together'), both);
  }
});
test('a thrown letter is caught by a friend', () => {
  const f = field([{ x: -300, y: 200 }, { x: 0, y: 210 }]), letter = sim.addThing(f.world, 'letter', -300, 200);
  sim.giveThing(f.world, letter, f.world.heroes[0]);
  assert.ok(f.press(0, 'toss', 0));
  f.run(CARRY.flight + 60);
  assert.equal(letter.holder, 1);
  assert.deepEqual(f.log.find((l) => l[0] === 'caught'), ['caught', 1]);
});
test('time runs out for a hero nobody helps, a friend helps him up', () => {
  const alone = field([{ x: 0, y: 200 }, { x: 300, y: 200 }]);
  sim.downHero(alone.world, alone.world.heroes[0]);
  alone.run(21000);
  assert.deepEqual(alone.log.find((l) => l[0] === 'out'), ['out', 0, 'time']);
  const near = field([{ x: 0, y: 200 }, { x: 40, y: 200 }]);
  sim.downHero(near.world, near.world.heroes[0]);
  near.run(2600);
  assert.ok(near.world.heroes[0].hp > 0);
});
test('cheering charges the Last Hero, only from the ground', () => {
  const f = field([{ x: 0, y: 200 }, { x: 300, y: 200 }]), [last, friend] = f.world.heroes;
  f.world.run.last = 0;
  last.rally = 10;
  assert.equal(sim.cheer(f.world, friend, 5), 0, 'a standing friend cannot cheer');
  sim.downHero(f.world, friend);
  assert.equal(sim.cheer(f.world, friend, 99), 8);
  assert.ok(last.rally > 10);
});
test('brains are asked every CROWD.think ms, gifts and twists stick', () => {
  const f = field([{ x: 0, y: 200 }]), hero = f.world.heroes[0];
  let asked = 0;
  sim.spawnFoe(f.world, 'soldier', 300, 200);
  f.hooks.think = () => { asked++; };
  f.run(1000);
  assert.ok(asked >= 8 && asked <= 1000 / CROWD.think + 1, 'asked ' + asked);
  assert.equal(sim.learnGift(f.world, hero, 'steel'), 1);
  assert.equal(hero.hpMax, 125);
  sim.enterPlace(f.world, 'ring:guvno');
  assert.ok(f.world.pvp && f.world.ring);
  sim.setTwist(f.world, 'ice');
  assert.equal(f.world.grip, 0.25);
});
