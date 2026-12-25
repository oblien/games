// The rules without a network. SKELETON with the most important promises, the core package adds one test per rule of DESIGN.md. Owner: core.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRules } from '../../src/sim/conductor.js';
import { startMeeting } from '../../src/sim/flow.js';
import { die } from '../../src/sim/acts.js';
import { living, everyone, moveTo } from '../../src/sim/state.js';
import { NET } from '../../src/data/config.js';
import { squeeze } from '../../src/net/seal.js';
import { playRound } from '../rounds.mjs';

/** A running tide with p people and bots, everything under control of the test. */
export function tide({ people = 4, bots = 0, seed = 5, opts = {} } = {}) {
  const rules = createRules({ seed }), seats = Array.from({ length: people }, (_, i) => ({ id: 'seat' + i, index: i, name: 'P' + i, isBot: false, isHost: !i, connected: true, owner: null }));
  const sent = [], ctx = { time: 1000, seats, solo: people === 1, seat: (id) => seats.find((s) => s.id === id), save() {}, broadcast: (n, d) => sent.push([null, n, d]), send: (id, n, d) => sent.push([id, n, d]) };
  const s = rules.init(ctx);
  seats.forEach((p) => rules.join(s, p, ctx));
  Object.assign(s.lobby.opts, { bots, ...opts });
  seats.slice(1).forEach((p) => rules.action(s, p, 'ready', { ready: true }, ctx));
  rules.action(s, seats[0], 'start', {}, ctx);
  const run = (seconds, until) => {
    for (let k = 0; k < seconds * 30 && !until?.(); k++) (ctx.time += 1000 / 30), rules.step(s, 1 / 30, ctx);
  };
  run(20, () => s.round.phase === 'tide');
  const act = (a, name, data) => rules.action(s, ctx.seat(a.seat), name, data, ctx);
  return { s, rules, ctx, seats, run, act, sent, lurker: everyone(s).find((a) => a.side === 'lurker'), crew: everyone(s).filter((a) => a.side === 'crew') };
}

test('a whole round with wind-ups ends with a result', () => {
  for (const seed of [11, 12]) {
    const { tally, s } = playRound({ seed, size: 8 });
    assert.ok(tally && ['crew', 'lurker'].includes(tally.win), 'stuck in ' + s.round.phase);
    assert.equal(tally.rows.length, 8);
  }
});
test('a kill needs a Lurker, a victim in reach and a ready blade', () => {
  const g = tide(), [victim, other] = g.crew;
  assert.throws(() => g.act(victim, 'kill', { t: other.i }), /not_now/);
  assert.throws(() => g.act(g.lurker, 'kill', { t: victim.i }), /not_ready/);
  g.lurker.killAt = 0;
  moveTo(victim, 45, 30);
  assert.throws(() => g.act(g.lurker, 'kill', { t: victim.i }), /too_far/);
  g.lurker.kits = ['stalker'];
  moveTo(victim, g.lurker.x + 0.9, g.lurker.y);
  g.act(g.lurker, 'kill', { t: victim.i });
  assert.ok(!victim.alive && g.s.bodies.length === 1);
});
test('nobody receives a secret', () => {
  const g = tide({ people: 6 });
  const text = JSON.stringify(g.rules.shared(g.s));
  assert.ok(!/"side":"(crew|lurker)|"kit":"/.test(text));
  for (const a of g.crew) {
    const mine = g.rules.mine(g.s, a.seat);
    assert.equal(mine.roles, null);
    assert.deepEqual(mine.mates, []);
    const view = g.rules.view(g.s, a.seat);
    assert.ok(view.actors.every((o) => !(o.flags & 1)), 'no glowing eyes before the masks are off');
  }
});
test('a meeting: statements appear together, votes stay secret, the majority decides', () => {
  const g = tide({ people: 5 }), [victim, ...rest] = g.crew;
  die(g.s, victim, g.lurker);
  startMeeting(g.s, 'body', rest[0].i, victim.i);
  g.run(4, () => g.s.round.phase === 'alibi');
  g.act(rest[0], 'say', { c: { k: 'alibi', r: 2, w: -1 } });
  assert.equal(g.rules.shared(g.s).meet.alibis, null);
  g.run(12, () => g.s.round.phase === 'floor');
  assert.equal(g.rules.shared(g.s).meet.alibis[rest[0].i].r, 2);
  for (const a of living(g.s)) g.act(a, 'vote', { t: a === g.lurker ? rest[0].i : g.lurker.i });
  assert.equal(g.rules.shared(g.s).meet.votes, null);
  g.run(12, () => g.s.round.phase === 'win');
  assert.equal(g.s.win.side, 'crew');
});
test('state survives pack and unpack', () => {
  const g = tide({ people: 3, bots: 8 });
  g.run(30);
  const saved = JSON.parse(JSON.stringify(g.rules.pack(g.s)));
  assert.ok(squeeze(saved).length <= NET.packMax);
  const next = g.rules.unpack(saved, g.ctx);
  assert.deepEqual(everyone(next).map((a) => [a.i, a.side, a.kits, a.alive, a.seat]), everyone(g.s).map((a) => [a.i, a.side, a.kits, a.alive, a.seat]));
  assert.equal(next.work.units, g.s.work.units);
});
