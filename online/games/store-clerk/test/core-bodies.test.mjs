// Bodies: shove, slap, knockdown, lifting, throwing people, slipping. And the promise that nobody lies around for four seconds.
import test from 'node:test';
import assert from 'node:assert/strict';
import { npc, store } from './core-kit.mjs';
import { CS, FX, HOLD, NS, TARGET, isFree } from '../src/protocol.js';
import { GOOD, THING } from '../src/data/goods.js';
import { NPC } from '../src/data/people.js';
import { TUNE } from '../src/data/tune.js';
import { addSpill, knock, wearHen } from '../src/sim/api.js';
import { bestTarget } from '../src/sim/target.js';
import { mem } from '../src/sim/state.js';

const pair = (o) => {
  const w = store({ clerks: 2, ...o }), [a, b] = w.S.clerks;
  w.put(a, 7, 6.6, { x: 9, z: 6.6 });
  w.put(b, 8.2, 6.6, { x: 7, z: 6.6 });
  return { w, a, b, S: w.S };
};
const until = (w, s, fn) => { let t = 0; w.run(s, () => ((t += 1 / 30), fn())); return t; };

test('a shove lunges 1.6 m and makes an empty-handed person stumble for 0.6 s', () => {
  const { w, a, b } = pair(), x = a.x;
  w.put(b, 14, 2);
  assert.ok(w.press(a, 'shove'));
  w.run(0.4);
  assert.ok(Math.abs(a.x - x - TUNE.shove.lunge) < 0.45, `lunge ${a.x - x}`);
  w.run(1);
  w.put(a, 7, 6.6, { x: 9, z: 6.6 });
  w.put(b, 8.2, 6.6, a);
  w.press(a, 'shove');
  w.run(0.15);
  assert.equal(b.st, CS.STUMBLE);
  const t = until(w, 2, () => isFree(b.st));
  assert.ok(t > 0.35 && t < 0.7, `${t}`);
  assert.ok(b.x > 8.8, `pushed to ${b.x}`);
  // Cooldown
  assert.equal(w.press(a, 'shove') && w.press(a, 'shove'), false);
});

test('somebody who carries goes down, drops it, gets up immune', () => {
  const { w, a, b, S } = pair();
  b.hold = { k: THING.BOX, a: 1, n: 5 };
  w.press(a, 'shove');
  w.run(0.2);
  assert.equal(b.st, CS.DOWN);
  assert.equal(b.hold, null);
  assert.equal(w.units(1) > 0, true);
  assert.equal(S.items.filter((i) => i.t === THING.BOX).length, 1);
  const t = until(w, 3, () => isFree(b.st));
  assert.ok(t > 1.2 && t < 1.7, `${t}`);
  // A colleague cannot do it again for four seconds.
  w.put(a, b.x - 1.1, b.z, b);
  w.run(0.5);
  w.clear();
  w.press(a, 'shove');
  w.run(0.4);
  assert.equal(b.st, CS.WALK);
  w.run(3.6);
  w.put(a, b.x - 1.1, b.z, b);
  w.press(a, 'shove');
  w.run(0.2);
  assert.notEqual(b.st, CS.WALK);
});

test('three slaps floor a person, the first one knocks things loose', () => {
  const { w, a, b, S } = pair();
  w.put(b, 8, 6.6, a);
  b.hold = { k: GOOD.cheese, a: 0 };
  assert.ok(w.press(a, 'slap'));
  assert.equal(b.hold, null);
  assert.equal(S.items.at(-1).t, GOOD.cheese);
  for (let k = 0; k < 2; k++) {
    w.run(0.44);
    w.put(a, b.x - 0.9, b.z, b);
    w.press(a, 'slap');
  }
  assert.equal(b.st, CS.DOWN, JSON.stringify(w.seen('hit')));
});

test('friendly fire off: colleagues only stumble', () => {
  const { w, a, b, S } = pair();
  S.lobby.opts.fire = false;
  b.hold = { k: THING.BOX, a: 1, n: 5 };
  w.press(a, 'shove');
  w.run(0.2);
  assert.equal(b.st, CS.STUMBLE);
  assert.ok(b.hold);
});

test('lift, carry, wriggle free after 2 s, or 0.9 s when mashing', () => {
  for (const mashing of [false, true]) {
    const { w, a, b, S } = pair();
    w.put(b, 7.9, 6.6, a);
    a.yaw = Math.PI / 2;
    const t = bestTarget(S, a, S.layout);
    assert.deepEqual([t.kind, t.k, t.i], ['lift', TARGET.CLERK, 1]);
    assert.ok(w.press(a, 'lift', t.k, t.i));
    assert.deepEqual([b.st, a.hold], [CS.CARRIED, { k: HOLD.CLERK, a: 1 }]);
    w.walk(a, 1, 0);
    let k = 0;
    const time = until(w, 4, () => (mashing && ++k % 4 === 0 && w.press(b, 'mash'), b.st !== CS.CARRIED));
    assert.ok(mashing ? time > 0.7 && time < 1.15 : time > 1.8 && time < 2.2, `${mashing} ${time}`);
    assert.equal(a.hold, null);
    assert.ok(a.x > 8, 'carried along');
    assert.equal(w.seen('free').length, 1);
  }
});

test('a thrown colleague flies 0.6 s, bowls people over and lies 0.8 s', () => {
  const w = store({ clerks: 3 }), { S } = w, [a, b, d] = S.clerks;
  w.put(a, 7, 6.5, { x: 9, z: 6.5 });
  w.put(b, 7.8, 6.5, a);
  w.put(d, 11.4, 6.5, a);
  w.press(a, 'lift', TARGET.CLERK, 1);
  w.run(0.3);
  assert.ok(w.press(a, 'throw', 1));
  assert.equal(b.st, CS.FLY);
  const air = until(w, 2, () => b.st !== CS.FLY);
  assert.ok(air > 0.4 && air < 0.85, `air ${air}`);
  assert.ok(b.x > 10.5, `x ${b.x}`);
  const y = w.seen('yeet')[0];
  assert.equal(y.who, 1);
  assert.equal(d.st, CS.DOWN);
  assert.equal(w.seen('land')[0].hits, 1);
  const lies = until(w, 3, () => isFree(b.st));
  assert.ok(lies > 0.5 && lies < 1, `lies ${lies}`);
});

test('whirling around first throws farther', () => {
  const dist = (whirl) => {
    const { w, a, b } = pair({ clerks: 2 });
    w.put(a, 4, 6.5, { x: 9, z: 6.5 });
    w.put(b, 4.8, 6.5, a);
    w.press(a, 'lift', TARGET.CLERK, 1);
    for (let k = 0; k < (whirl ? 24 : 2); k++) (a.yaw += whirl ? 0.42 : 0), w.run(1 / 30);
    a.yaw = Math.PI / 2;
    w.press(a, 'throw', 0.6);
    until(w, 2, () => b.st !== CS.FLY);
    return b.x - 4;
  };
  assert.ok(dist(true) > dist(false) * 1.3);
});

test('running over milk ends on the floor within half a second, a mop and the janitor do not slip', () => {
  for (const [apron, mop, falls] of [['cashier', false, true], ['janitor', false, false], ['cashier', true, false]]) {
    const w = store({ clerks: 1, aprons: [apron] }), { S } = w, c = S.clerks[0];
    let slips = 0;
    for (let k = 0; k < 12; k++) {
      S.spills.length = 0;
      S.items.length = 0;
      addSpill(S, 0, 8, 6.5, 0);
      S.spills[0].r = 0.8;
      w.put(c, 5.5, 6.5);
      c.hold = mop ? { k: THING.MOP, a: 0 } : null;
      Object.assign(mem(c), { immR: 0, immF: 0, lost: 0 });
      c.st = CS.WALK;
      w.walk(c, 1, 0);
      w.clear();
      w.run(1.1);
      slips += w.seen('slip').length;
      w.walk(c, 0, 0);
      w.run(1.5);
    }
    assert.ok(falls ? slips >= 5 : slips === 0, `${apron} ${mop} ${slips}`);
  }
});

test('jam is sticky, ketchup is not', () => {
  const w = store({ clerks: 1 }), { S } = w, c = S.clerks[0];
  addSpill(S, 2, 7, 6.5, 0);
  w.put(c, 5.8, 6.5);
  w.walk(c, 1, 0);
  w.run(0.6);
  assert.ok(c.fx & FX.STICKY);
  w.run(0.3);
  assert.ok(Math.hypot(c.vx, c.vz) < 2.4);
});

test('the hen suit: no knockdown, no boxes, long bouncing flights', () => {
  const { w, a, b, S } = pair();
  b.hold = { k: THING.BOX, a: 1, n: 5 };
  wearHen(S, b, 20);
  assert.equal(b.hold, null);
  assert.equal(knock(S, b, { x: 1, z: 0, power: 2, by: 0 }), false);
  assert.equal(b.st, CS.STUMBLE);
  w.run(8);
  w.put(a, 3.6, 6.5, { x: 9, z: 6.5 });
  w.put(b, 4.4, 6.5, a);
  assert.ok(w.press(a, 'lift', TARGET.CLERK, 1));
  w.press(a, 'throw', 1);
  w.clear();
  until(w, 4, () => b.st !== CS.FLY);
  assert.equal(w.seen('land').length, 3, 'two hops');
  assert.ok(b.x > 11, `${b.x}`);
  assert.equal(b.st, CS.WALK);
});

test('seven clerks against one: never four seconds without control, and time to breathe', () => {
  for (const mode of ['team', 'month']) {
    const w = store({ clerks: 8, mode, map: 'corner-shop' }), { S } = w, v = S.clerks[7];
    let lost = 0, worst = 0, free = 0, all = 0;
    w.put(v, 9, 6.6);
    let k = 0;
    w.run(60, () => {
      k++;
      all++;
      for (const c of S.clerks.slice(0, 7)) {
        const a = Math.atan2(v.x - c.x, v.z - c.z), d = Math.hypot(v.x - c.x, v.z - c.z);
        w.walk(c, d > 0.9 ? Math.sin(a) : 0, d > 0.9 ? Math.cos(a) : 0);
        S.inputs[c.id].y = a;
        if (c.hold && (k + c.id) % 20 === 0) c.yaw = a + 2, w.press(c, 'throw', 1);
        else if (d < 1.4 && isFree(c.st) && !c.hold) {
          c.yaw = a;
          const what = (k + c.id * 3) % 9;
          if (what === 0) w.press(c, 'lift', TARGET.CLERK, 7);
          else if (what === 3) w.press(c, 'shove', 7, -1);
          else if (what === 6) w.press(c, 'slap', 7, -1);
        }
      }
      if (S.items.length < 6) v.hold ??= { k: THING.BOX, a: 1, n: 5 };
      w.walk(v, Math.sin(k / 40), Math.cos(k / 40));
      if (isFree(v.st)) (free++), (lost = 0);
      else worst = Math.max(worst, (lost += 1 / 30));
      assert.ok(Number.isFinite(v.x + v.z + v.y), 'position is a number');
    });
    assert.ok(worst < 4, `${mode}: ${worst} s in one go`);
    assert.ok(free / all > (mode === 'team' ? 0.5 : 0.25), `${mode}: in control ${((free / all) * 100).toFixed(0)} %`);
  }
});

test('npcs: a thief falls over, Mr. Crumb does not, a shopper can be carried to the door', () => {
  const { w, a, b, S } = pair();
  w.put(b, 15.5, 1.5);
  const boss = npc(S, NPC.BOSS, 7.9, 6.6), goat = npc(S, NPC.GOAT, 7.9, 8.2);
  assert.equal(knock(S, boss, { x: 1, z: 0, power: 3, by: 0 }), false);
  assert.equal(boss.st, NS.WALK);
  assert.notEqual(bestTarget(S, a, S.layout).kind, 'lift');
  w.put(a, 7, 8.2, goat);
  assert.ok(w.press(a, 'lift', TARGET.NPC, goat.id));
  assert.equal(goat.st, NS.CARRIED);
  w.run(1);
  assert.ok(w.press(a, 'throw', 0.5));
  assert.equal(goat.st, NS.FLY);
  w.run(4);
  assert.ok(goat.st === NS.WALK && goat.y === 0);
});

test('two clerks at full speed bump, the second box falls', () => {
  const w = store({ clerks: 2, aprons: ['stocker', 'cashier'] }), { S } = w, [a, b] = S.clerks;
  w.put(a, 4, 6.5);
  w.put(b, 9, 6.5);
  a.hold = { k: THING.BOX, a: 1 | 32, n: 10 };
  w.walk(a, 1, 0);
  w.walk(b, -1, 0);
  w.run(1.5);
  assert.equal(w.seen('bump').length, 1);
  assert.deepEqual(a.hold, { k: THING.BOX, a: 1, n: 5 });
  assert.equal(S.items.filter((i) => i.t === THING.BOX).length, 1);
});
