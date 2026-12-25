// King of the Ring: the circle, points, the crown, coming back, the end. Rules in the pure simulation, then whole matches between bots.
import assert from 'node:assert/strict';
import test from 'node:test';
import { FIELD } from '../src/data/arenas.js';
import { CLASS_IDS } from '../src/data/classes.js';
import { RING } from '../src/data/rules.js';
import { fight, match, named, play, run, tick } from './helpers/duel.mjs';

const near = (a, b, slack, text) => assert.ok(Math.abs(a - b) <= slack, `${text ?? ''} ${a} should be about ${b}`);
const ffa = (n, more) => match([CLASS_IDS.concat(CLASS_IDS).slice(0, n)], { mode: 'ring', ffa: true, ...more });
const teams = (n, more) => match([CLASS_IDS.slice(0, n), CLASS_IDS.slice(0, n)], { mode: 'ring', ...more });
/** Nobody comes near: corners outside of the circle. */
const AWAY = [[20, 12], [-20, 12], [20, -12], [-20, -12], [0, 28]];
const put = (g, i, x, z) => Object.assign(g.S.slots[i].body, { x, z, vx: 0, vz: 0, drive: null });
const kill = (g, slot, by) => g.sim.rules.hurt(g.S, by, slot, 99999, 'combo', 'heavy');

test('a point per second for whoever stands alone in the circle, none while it is contested', () => {
  const g = fight(ffa(4), AWAY);
  assert.deepEqual([g.S.m.mode, g.S.m.ffa, g.S.m.points, g.S.m.ring.x, g.S.m.ring.z], ['ring', true, [0, 0, 0, 0], 0, 0]);
  run(g, 3);
  assert.deepEqual(g.S.m.points, [0, 0, 0, 0], 'an empty circle pays nobody');
  put(g, 2, 3, 3);
  run(g, 5.1);
  assert.deepEqual([g.S.m.points, g.S.m.ring.held, g.S.m.ring.contested], [[0, 0, 5, 0], 2, false]);
  put(g, 1, -3, 0);
  run(g, 3);
  assert.deepEqual([g.S.m.points[2], g.S.m.ring.held, g.S.m.ring.contested], [5, null, true]);
  put(g, 1, -20, 12);
  run(g, 2);
  assert.equal(g.S.m.points[2], 7);
});
test('friends hold it together without counting twice, one enemy is enough to spoil it', () => {
  const g = fight(teams(2), AWAY);
  put(g, 0, 2, 0);
  put(g, 1, -2, 0);
  run(g, 4.1);
  assert.deepEqual([g.S.m.points, g.S.m.ring.held], [[4, 0], 0]);
  put(g, 2, 0, 3);
  run(g, 2);
  assert.deepEqual([g.S.m.points, g.S.m.ring.contested], [[4, 0], true]);
});
test('a chicken holds nothing', () => {
  const g = fight(ffa(3), AWAY);
  g.sim.rules.control(g.S, 0, 'chicken', 3, 1);
  put(g, 0, 0, 0);
  run(g, 2.5);
  assert.deepEqual(g.S.m.points, [0, 0, 0]);
});
test('the circle moves at 1:15 and 2:30 after five seconds of warning', () => {
  const g = fight(ffa(3), AWAY), moves = [];
  let was = '0,0', told = null;
  for (let i = 0; i < 30 * 160; i++) {
    tick(g);
    // Nobody may win meanwhile.
    g.S.slots.forEach((u, n) => (put(g, n, ...AWAY[n]), (u.hp = u.hpMax)));
    const { ring, startsAt } = g.S.m, t = (g.S.now - startsAt) / 1000;
    if (ring.next && told !== ring.at) (told = ring.at), moves.push(['warn', Math.round(t)]);
    if (ring.x + ',' + ring.z !== was) (was = ring.x + ',' + ring.z), moves.push([was, Math.round(t)]);
  }
  assert.deepEqual(moves, [['warn', 70], ['0,-22', 75], ['warn', 145], ['0,22', 150]]);
  assert.deepEqual(named(g, 'ring').map((e) => [e.x, e.z, e.ms]), [[0, -22, 5000], [0, 22, 5000]]);
});
test('a takedown pays 2, helping 1. The crown goes to the best, taking the king down pays 5 more', () => {
  const g = fight(ffa(4), AWAY);
  put(g, 0, 0, 0);
  run(g, 4.1);
  assert.deepEqual([g.S.m.king, named(g, 'crown').map((e) => [e.to, e.from])], [0, [[0, null]]]);
  assert.ok(g.sim.view(g.S).units[0].status & (1 << 11), 'everybody sees the crown');
  // Somebody without a crown falls first.
  g.sim.rules.hurt(g.S, 3, 1, 50, 'combo');
  kill(g, 1, 2);
  assert.deepEqual(g.S.m.points, [4, 0, RING.takedown, 0]);
  g.sim.rules.hurt(g.S, 3, 0, 50, 'combo');
  kill(g, 0, 2);
  assert.deepEqual([g.S.m.points, g.S.m.king], [[4, 0, 2 * RING.takedown + RING.dethrone, 0], 2]);
  assert.deepEqual(named(g, 'crown').at(-1), { name: 'crown', at: g.clock.now, to: 2, from: 0 });
  assert.equal(g.S.slots[2].stats.goals, 1);
  const t = fight(teams(2), AWAY);
  t.sim.rules.hurt(t.S, 1, 2, 50, 'combo');
  kill(t, 2, 0);
  assert.deepEqual(t.S.m.points, [RING.takedown + RING.assist, 0]);
});
test('whoever falls is a chicken for four seconds and hatches as a fighter, far away and safe for a moment', () => {
  const g = fight(ffa(4), [[0, 0], [2, 0], [0, 28], [-2, 0]]);
  kill(g, 0, 1);
  const forms = [];
  let u = g.S.slots[0], back = 0;
  for (let i = 0; i < 30 * 9 && !back; i++) {
    tick(g);
    if (forms.at(-1)?.[0] !== u.form) forms.push([u.form, i / 30]);
    if (forms.length > 2 && u.form === 'fighter' && u.hp > 0) back = i / 30;
  }
  assert.deepEqual(forms.map((f) => f[0]), ['fighter', 'egg', 'chicken', 'fighter']);
  near(back - forms[2][1], RING.respawn, 0.1, 'seconds as a chicken');
  assert.deepEqual([u.hp, named(g, 'hatch').map((e) => e.as)], [u.hpMax, ['chicken', 'fighter']]);
  for (const v of g.S.slots.slice(1)) assert.ok(Math.hypot(v.body.x - u.body.x, v.body.z - u.body.z) > 10, 'not into the arms of somebody');
  assert.equal(g.sim.rules.hurt(g.S, 1, 0, 100, 'combo'), 0, 'protected');
  run(g, RING.protect + 0.2);
  assert.ok(g.sim.rules.hurt(g.S, 1, 0, 100, 'combo') > 0);
});
test('the goal ends it at once, a tie at the end of the clock goes on, but never longer than half a minute', () => {
  const g = fight(ffa(3), AWAY);
  g.S.m.points[1] = g.S.m.goal - 1;
  put(g, 1, 0, 0);
  for (let i = 0; g.S.m.phase === 'fight'; i++) assert.ok((tick(g), i < 60));
  assert.deepEqual([g.S.m.phase, g.S.m.winner, g.S.slots[1].act], ['end', 1, 'win']);
  let over = false;
  for (let i = 0; i < 200 && !over; i++) over = tick(g) === 'over';
  assert.ok(over);
  const r = g.sim.results(g.S);
  assert.deepEqual([r.winner, r.winners, r.awards.length, r.rows.length], [1, [1], 3, 3]);

  const late = (points, inside) => {
    const h = fight(ffa(3), AWAY);
    h.S.m.points = points;
    h.S.m.startsAt -= (RING.limit - 1) * 1000;
    for (let i = 0; i < 30 * 40 && h.S.m.phase === 'fight'; i++) (tick(h), h.S.slots.forEach((u, n) => (put(h, n, ...(inside.includes(n) ? [n * 2, h.S.m.ring.z] : AWAY[n])), (u.hp = u.hpMax))));
    return [h.S.lasted, h.S.m.winner, named(h, 'stage').filter((e) => e.kind === 'overtime').length];
  };
  const clear = late([9, 4, 2], []), tie = late([9, 9, 2], []), hot = late([9, 4, 2], [1, 2]);
  assert.ok(clear[0] < RING.limit + 0.2 && clear[1] === 0 && clear[2] === 0, clear.join());
  near(tie[0], RING.limit + RING.overtime, 0.2);
  assert.equal(tie[2], 1);
  near(hot[0], RING.limit + RING.overtime, 0.2, 'contested');
});
test('whole matches with 2 to 8 bodies: they end in time, somebody wins, nobody leaves the floor', () => {
  let falls = 0, held = 0, steps = 0;
  const lengths = [];
  for (const [n, free] of [[2, true], [3, true], [5, true], [6, true], [8, true], [4, false], [6, false], [8, false]]) {
    const g = free ? ffa(n, { seed: n * 77, arena: n % 2 ? 'tusk' : 'lion' }) : teams(n / 2, { seed: n * 31 });
    const seconds = play(g, {
      every: ({ S }) => {
        if (S.m.phase !== 'fight') return;
        steps++;
        if (S.m.ring.held != null) held++;
        for (const u of S.slots) assert.ok((u.body.x / FIELD.rx) ** 2 + (u.body.z / FIELD.rz) ** 2 <= 1.001 && Number.isFinite(u.hp) && u.hp >= 0 && u.hype >= 0 && u.hype <= 100);
      },
    });
    lengths.push(Math.round(seconds));
    assert.ok(seconds < 3 + RING.limit + RING.overtime + 5, n + ' bodies take ' + seconds);
    assert.equal(g.S.m.phase, 'over');
    const best = Math.max(...g.S.m.points);
    assert.equal(g.S.m.points[g.S.m.winner], best);
    assert.deepEqual(g.sim.results(g.S).awards.flatMap((a) => (a.with == null ? [a.player] : [a.player, a.with])).sort((a, b) => a - b), g.S.slots.map((u) => u.i), 'an award for everybody');
    falls += named(g, 'fall').length;
    assert.ok(named(g, 'crown').length >= 1);
  }
  console.log('# seconds', lengths.join(' '), 'falls', falls, 'held', Math.round((held / steps) * 100) + '%');
  assert.ok(falls > 25);
});
test('saved in the middle: points, crown and the place of the circle come back', () => {
  const g = fight(ffa(5, { seed: 9 }));
  play(g, { until: ({ S }) => S.m.phase === 'fight' && S.now - S.m.startsAt > 82000 });
  const small = JSON.parse(JSON.stringify(g.sim.save(g.S))), S = g.sim.load(small, g.clock.now);
  assert.deepEqual([S.m.points, S.m.phase], [g.S.m.points, 'ready']);
  let now = g.clock.now;
  for (let i = 0; i < 30 * 5; i++) g.sim.step(S, () => undefined, 1 / 30, (now += 1000 / 30));
  assert.equal(S.m.phase, 'fight');
  near((S.now - S.m.startsAt) / 1000, small.t, 4);
  assert.deepEqual([S.m.ring.x, S.m.ring.z], [0, -22], 'the circle has already moved');
  const full = g.sim.load(JSON.parse(JSON.stringify(g.sim.hand(g.S))), g.clock.now);
  assert.deepEqual([full.m.points, full.m.phase, full.m.ring, full.m.king], [g.S.m.points, 'fight', g.S.m.ring, g.S.m.king]);
});
