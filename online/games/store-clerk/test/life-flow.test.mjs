// The clock of a match: phases, votes, results, save and restore. Days are cut short here, the rules are the same.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeRoom } from './life-kit.mjs';
import { DAYS, MONTH, RIVAL } from '../src/data/shift.js';
import { decodeFrame, encodeFrame, FACTS, PHASE } from '../src/protocol.js';
import { MAP_IDS } from '../src/data/maps.js';
import { AWARDS } from '../src/data/awards.js';
import { UPGRADE } from '../src/data/upgrades.js';

const LENGTH = DAYS.map((d) => d.length), award = new Set(AWARDS.map((a) => a.id));
const short = (n) => (DAYS.forEach((d) => (d.length = n)), (RIVAL.length = n), (MONTH.length = n));
const human = (R) => R.seats.find((s) => !s.isBot);

function check(r, S) {
  assert.ok(r && typeof r.title === 'string' && r.title.length > 3 && !/undefined|NaN|null/.test(JSON.stringify({ ...r, rows: r.rows.map((o) => ({ ...o })) }).replace(/"week":\[[^\]]*\]/, '')), JSON.stringify(r).slice(0, 300));
  assert.ok(r.stars >= 0 && r.stars <= 3);
  assert.ok(r.lines.length >= 2 && r.lines.every((l) => l.length === 2 && l.every((t) => typeof t === 'string')));
  assert.equal(r.awards.length, S.clerks.length);
  assert.equal(new Set(r.awards.map((a) => a.id)).size, r.awards.length, 'no sticker twice');
  for (const a of r.awards) assert.ok(award.has(a.id) && S.clerks.some((c) => c.id === a.clerk) && Number.isFinite(a.n));
  assert.equal(r.rows.length, S.clerks.length);
  assert.ok(JSON.stringify(r).length < 3500, 'result is small');
}

test('a whole week runs through all phases', () => {
  short(14);
  const R = makeRoom({ seed: 5, humans: 2, drive: true, opts: { length: 'week' } }), S = R.S, seen = [], maps = [];
  R.record = false;
  R.step(30);
  R.open();
  let last = '', days = 0;
  R.on = (name) => assert.ok(name in FACTS, name);
  R.until((W) => {
    const key = W.round.phase + W.round.n;
    if (key !== last) {
      last = key;
      seen.push(W.round.phase);
      if (W.round.phase === PHASE.OPEN) maps.push(W.round.map), days++;
      if (W.round.phase === PHASE.VOTE) {
        assert.equal(W.round.map, 'break-room');
        assert.ok(W.round.mats.length === 3 && W.round.mats.every((m) => UPGRADE[m.id]));
      }
      if (W.round.phase === PHASE.RESULTS) check(W.round.result, W);
      assert.ok(decodeFrame(encodeFrame(W, MAP_IDS.indexOf(W.round.map))));
    }
    return W.lobby.phase === 'results';
  }, 600);
  assert.equal(days, 6);
  assert.deepEqual(maps, DAYS.map((d) => d.map));
  assert.equal(seen.filter((p) => p === PHASE.VOTE).length, 5);
  assert.equal(S.round.upgrades[0].length >= 5, true, S.round.upgrades[0].join());
  assert.equal(new Set(S.round.upgrades[0]).size, S.round.upgrades[0].length);
  const r = S.round.result;
  check(r, S);
  assert.equal(r.final, true);
  assert.equal(S.lobby.results, r);
  // Nobody asks for another one: back to the Break Room.
  assert.ok(R.until((W) => W.lobby.phase === 'lobby', 40));
  R.step(3);
  assert.equal(S.round.phase, PHASE.BREAK);
  assert.equal(S.round.map, 'break-room');
  assert.equal(S.npcs.length, 0);
});

test('Rival Stores and Clerk of the Month end with a valid result', () => {
  short(16);
  for (const mode of ['rival', 'month']) {
    const R = makeRoom({ seed: 8, humans: 2, drive: true, opts: { mode, length: 'week' } }), S = R.S;
    R.open();
    assert.equal(S.round.mode, mode);
    if (mode === 'rival') assert.deepEqual([0, 1].map((t) => S.clerks.filter((c) => c.team === t).length), [2, 2]);
    assert.ok(R.until((W) => W.lobby.phase === 'results', 260), mode + ' ends');
    check(S.round.result, S);
    assert.equal(S.round.result.final, true);
    if (mode === 'rival') assert.ok(S.round.wins[0] + S.round.wins[1] <= RIVAL.best && S.round.day >= 1);
  }
});

test('one day, again, next, stop', () => {
  short(10);
  const R = makeRoom({ seed: 3, humans: 1, drive: true, opts: { length: 'day' } }), S = R.S;
  R.open();
  assert.equal(S.round.map, 'corner-shop');
  R.until((W) => W.lobby.phase === 'results', 60);
  R.act(human(R), 'next', { go: 'again' });
  assert.ok(R.until((W) => W.round.phase === PHASE.OPEN, 30));
  assert.equal(S.round.map, 'corner-shop', 'the same day again');
  R.until((W) => W.lobby.phase === 'results', 60);
  R.act(human(R), 'next', { go: 'next' });
  assert.ok(R.until((W) => W.round.phase === PHASE.OPEN, 30));
  assert.equal(S.round.map, 'big-box', 'the next day of the week');
  assert.throws(() => R.act(human(R), 'next', { go: 'nonsense' }));
  R.act(human(R), 'next', { go: 'stop' });
  assert.ok(R.until((W) => W.lobby.phase === 'lobby', 10));
  assert.equal(S.round.map, 'break-room');
  // A week: the results page waits for a click, 'again' repeats the day.
  R.act(human(R), 'option', { key: 'length', value: 'week' });
  R.open();
  R.until((W) => W.round.phase === PHASE.RESULTS, 60);
  R.act(human(R), 'next', { go: 'again' });
  assert.ok(R.until((W) => W.round.phase === PHASE.OPEN, 30));
  assert.equal(S.round.day, 0);
  R.until((W) => W.round.phase === PHASE.RESULTS, 60);
  R.act(human(R), 'next', { go: 'next' });
  assert.ok(R.until((W) => W.round.phase === PHASE.VOTE, 5));
  assert.ok(R.until((W) => W.round.phase === PHASE.OPEN && W.round.day === 1, 40));
});

test('a checkpoint in the middle of a day comes back with everybody in it', () => {
  short(60);
  const R = makeRoom({ seed: 11, humans: 2, drive: true, opts: { store: 'big-box', length: 'week' } });
  R.open();
  R.step(30 * 34);
  const S = R.S, saved = R.checkpoint(), size = JSON.stringify(saved.life).length, all = JSON.stringify(saved).length;
  assert.ok(size < 2500, 'life row ' + size);
  assert.ok(all < 7900, 'checkpoint ' + all);
  const frame = encodeFrame(S, MAP_IDS.indexOf(S.round.map)), shared = JSON.parse(JSON.stringify({ lobby: null, round: S.round, jobs: S.jobs, values: S.life.values })), before = { cash: S.cash[0], people: S.npcs.length, left: S.round.closesAt - S.t };
  assert.ok(before.people >= 2);
  // Another computer takes over. net.js lets the clock go on where the last frame stopped.
  const Q = makeRoom({ seed: 99, saved, last: { snapshot: frame, shared }, time: R.ctx.time + 400, seats: R.seats, drive: true }), T = Q.S;
  assert.equal(T.round.phase, PHASE.OPEN);
  assert.equal(T.cash[0], before.cash);
  Q.step(1);
  assert.ok(Math.abs(T.round.closesAt - T.t - before.left) < 500, `time left ${T.round.closesAt - T.t} was ${before.left}`);
  assert.ok(T.npcs.length >= 1 && T.npcs.every((n) => n.b), 'everybody has a mind');
  assert.ok(Q.until((W) => W.round.phase === PHASE.RESULTS, 60));
  check(T.round.result, T);
  assert.ok(T.life.tally.served >= S.life.tally.served);
  // Nonsense never breaks the room.
  for (const life of [null, {}, { v: 1 }, { v: 1, npcs: 'x', vans: 3 }]) {
    const W = makeRoom({ saved: { ...saved, life }, time: 5000, seats: R.seats, drive: true });
    W.step(20);
    assert.ok(W.S.life.v);
  }
});
test.after(() => DAYS.forEach((d, i) => (d.length = LENGTH[i])));
