// Friends come late, leave, lose their connection, and the host changes. The match goes on.
import assert from 'node:assert/strict';
const jobs = []; const test = (name, fn) => jobs.push([name, fn]);
import { table } from '/tmp/claude-0/s/473610495019/scratchpad/work/claudecraft-arena/core/table-debug.mjs';

const clean = (t) => {
  t.room.assertClean();
  for (const s of t.seats) assert.deepEqual(s.net.stats.warnings, [], s.net.me?.name);
};
const slots = (t) => t.S.slots.map((u) => u.seat);

test('alone against bots: title, practice lobby, match, results, lobby', async () => {
  const t = table({ seats: 1, solo: true }), [a] = t.seats;
  await t.run(400);
  assert.equal(a.frame.screen, 'title');
  assert.equal(a.frame.units.filter((u) => u.on).length, 5);
  assert.ok(a.frame.units.every((u) => !u.name));
  await a.session.act('pick', { pick: 'rogue' });
  await t.run(100);
  assert.equal(a.me.cls, 'rogue');
  a.session.practice(true);
  await t.run(100);
  assert.equal(a.frame.screen, 'lobby');
  await t.fight();
  assert.equal(t.S.slots.length, 4);
  assert.equal(a.me.cls, 'rogue');
  assert.equal(new Set(t.S.slots.filter((u) => u.team === a.me.team).map((u) => u.cls)).size, 2, 'a mixed team');
  for (let i = 0; i < 3; i++) {
    await t.until(() => t.S?.m.phase === 'fight', 30000);
    t.fell(1 - a.me.team);
    await t.until(() => t.S.m.phase !== 'fight');
  }
  await t.until(() => a.frame.screen === 'results', 20000);
  const r = a.net.shared.lobby.results;
  assert.deepEqual(r.winners.includes(a.id), true);
  assert.ok(a.frame.units.some((u) => u.on && u.act === 'win'));
  await a.session.act('toLobby');
  await t.until(() => a.frame.screen === 'lobby' || a.frame.screen === 'title');
  assert.equal(t.S, null);
  clean(t);
});

test('late: takes over a bot at once, hatches as a chicken when all bodies are people, fights next round', async () => {
  const t = table({ seats: 3 });
  await t.fight({ size: 2 });
  assert.equal(t.S.slots.length, 4);
  const bot = t.S.slots.findIndex((u) => u.isBot), hp = (t.S.slots[bot].hp = 500);
  const d = await t.join('Late Lea');
  await t.until(() => d.frame.screen === 'play' && d.me);
  assert.equal(d.me.slot, bot, 'the body of the bot');
  assert.equal(t.S.slots.length, 4);
  assert.ok(t.S.slots[bot].hp <= hp && !t.S.slots[bot].isBot);
  await t.run(300);
  assert.equal(t.seats[1].frame.units[bot].name, 'Late Lea');
  const e = await t.join('Later Lou');
  await t.until(() => e.frame.screen === 'play' && e.me);
  assert.deepEqual([t.S.slots.length, e.me.form], [5, 'chicken']);
  await t.run(1500);
  assert.ok(t.same((s) => s.frame.units.filter((u) => u.on).length).size === 1);
  t.fell(1);
  await t.until(() => t.S.m.round === 2 && t.S.m.phase === 'fight', 30000);
  await t.run(300);
  assert.equal(e.me.form, 'fighter');
  const [few, many] = [0, 1].map((team) => t.S.slots.filter((u) => u.team === team)).sort((a, b) => a.length - b.length);
  assert.ok(few[0].hpMax / 1000 > many[0].hpMax / 1400 || few[0].might > many[0].might, 'the smaller side is helped');
  clean(t);
});

test('leaving, sleeping, losing the connection: a bot plays until they are back', async () => {
  const t = table({ seats: 4 });
  await t.fight({ size: 2 });
  const [a, b, c, d] = t.seats, slotB = b.me.slot, slotC = c.me.slot;
  t.room.leave(b.game);
  b.gone = true;
  await t.run(700);
  assert.ok(t.S.slots[slotB].isBot, 'a bot fills the place');
  assert.equal(t.S.slots.length, 4);
  assert.equal(a.frame.units[slotB].isBot, true);
  const at = { ...t.S.slots[slotC].body };
  t.room.drop(c.game);
  await t.run(3000);
  assert.ok(t.S.slots[slotC].away && !t.S.slots[slotC].isBot);
  assert.ok(Math.hypot(t.S.slots[slotC].body.x - at.x, t.S.slots[slotC].body.z - at.z) > 0.5 || !(t.S.slots[slotC].hp > 0), 'does not stand around');
  assert.ok(c.frame.units.some((u) => u.on), 'the picture stays');
  t.room.back(c.game);
  await t.until(() => c.net.phase === 'live' && !t.S?.slots[slotC]?.away);
  assert.equal(c.me.slot, slotC, 'the same body');
  // Somebody fetches a drink.
  d.idle = true;
  t.S.slots.forEach((u) => (u.hp = u.hpMax = 60000));
  await t.run(21500);
  assert.equal(t.S.slots[d.me.slot].away, true);
  assert.ok(d.seen.fill >= 1);
  d.idle = false;
  await t.until(() => !t.S.slots[d.me.slot].away);
  clean(t);
});

test('the host hands over in every phase: same score, same boons, same health, nobody stands in a wall', async () => {
  const t = table({ seats: 4, latency: 50 });
  await t.until(() => t.seats.every((s) => s.frame.screen === 'lobby'));
  const pass = async (to) => {
    if (process.env.LOUD) console.log('pass', to, t.seats.map((s) => s.net.phase + '/' + s.frame.screen + '/' + s.frame.match.phase).join(' '));
    t.room.transfer(t.seats[to].game);
    await t.until(() => t.seats[to].net.isHost && t.seats.filter((s) => s.net.isHost).length === 1, 9000);
    await t.run(300);
  };
  await pass(1);
  assert.equal(t.seats[0].frame.screen, 'lobby');
  await t.host().session.act('option', { key: 'size', value: 3 });
  await t.host().session.act('start');
  await t.run(500);
  await pass(2); // countdown
  await t.until(() => t.S?.m.phase === 'intro', 9000);
  await pass(3);
  assert.equal(t.S.slots.length, 6);
  await t.until(() => t.S.m.phase === 'fight', 12000);
  await t.run(6000);
  const before = { hp: t.S.slots.map((u) => u.hp), seats: slots(t), clock: (t.S.now - t.S.m.startsAt) / 1000, max: t.S.slots.map((u) => u.hpMax) };
  await pass(0);
  assert.deepEqual(slots(t), before.seats);
  assert.equal(t.S.m.phase, 'fight');
  const clock = (t.S.now - t.S.m.startsAt) / 1000;
  assert.ok(clock > before.clock && clock < before.clock + 4, clock + ' after ' + before.clock);
  t.S.slots.forEach((u, i) => assert.ok(u.hpMax === before.max[i] && u.hp <= before.max[i] && u.hp >= before.hp[i] - 700, 'health of ' + i));
  t.fell(1);
  await t.until(() => t.S.m.phase === 'end');
  await pass(1);
  assert.deepEqual(t.S.m.score, [1, 0]);
  await t.until(() => t.S.m.phase === 'draft');
  const card = t.S.draft.cards[t.seats[2].me.slot][1];
  await t.seats[2].session.act('boon', { id: card });
  await pass(2);
  assert.equal(t.S.draft.picked[t.seats[2].me.slot], card);
  await t.until(() => t.S.m.phase === 'fight' && t.S.m.round === 2, 15000);
  assert.ok(t.S.slots[t.seats[2].me.slot].boons.includes(card));
  assert.ok(t.S.slots.every((u) => u.boons.length === 1));
  for (const team of [1, 1]) {
    await t.until(() => t.S?.m.phase === 'fight', 20000);
    t.fell(team);
    await t.until(() => t.S?.m.phase !== 'fight');
  }
  await t.until(() => t.seats.every((s) => s.frame.screen === 'results'), 20000);
  await pass(3);
  assert.equal(t.seats[0].net.shared.lobby.results.rows.length, 6);
  await t.host().session.act('toLobby');
  await t.until(() => t.seats.every((s) => s.frame.screen === 'lobby'));
  await t.run(500);
  assert.equal(t.host().net.players.filter((p) => p.isBot).length, 0, 'the helpers have left');
  clean(t);
  const sizes = t.seats.map((s) => s.net.stats.handoverBytes ?? 0);
  console.log('# handover', sizes, 'checkpoint', t.seats.map((s) => s.net.stats.checkpointBytes));
});

test('the host reloads the page: the round starts again, score and boons stay', async () => {
  const t = table({ seats: 3 });
  await t.fight({ size: 2 });
  t.fell(1);
  await t.until(() => t.S.m.round === 2 && t.S.m.phase === 'fight', 30000);
  await t.run(4000);
  const [a, b] = t.seats, seats = slots(t), boons = t.S.slots.map((u) => u.boons.join());
  t.room.drop(a.game);
  a.gone = true;
  await t.run(800);
  assert.equal(b.net.phase, 'host-away');
  a.session.dispose();
  const again = t.reload(a);
  await t.until(() => again.net.phase === 'live' && again.frame.screen === 'play' && t.S?.m.phase === 'fight', 20000);
  await t.until(() => b.net.phase === 'live' && b.frame.match.phase === 'fight', 9000);
  assert.deepEqual([t.S.m.round, t.S.m.score], [2, [1, 0]]);
  assert.deepEqual([slots(t), t.S.slots.map((u) => u.boons.join())], [seats, boons]);
  await t.run(3000);
  assert.ok(b.me && b.frame.units.filter((u) => u.on).length === 4);
  t.room.assertClean();
});
for (const [name, fn] of jobs) if (name.includes('hands over')) { try { await fn(); console.log('fine', name); } catch (e) { console.log(name, String(e.stack).slice(0, 1500)); } }
