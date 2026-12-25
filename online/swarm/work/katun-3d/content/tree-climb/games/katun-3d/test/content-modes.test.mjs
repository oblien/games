// Plans, votes, demands, generations, thieves, ties, awards. No network, no browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CLOCK } from '../src/data/rules.js';
import { CONTEST_IDS } from '../src/data/contests.js';
import { DEMANDS, GENERATIONS, THIEVES } from '../src/data/modes.js';
import { cardsFor } from '../src/data/blueprints.js';
import { newBody, newMatch, reviveMatch, saveMatch } from '../src/sim/state.js';
import { packSnapshot } from '../src/protocol.js';
import { modeAction, planFor, resultsOf } from '../src/sim/modes/index.js';
import { GOLDEN_ID, modsOf, tied } from '../src/sim/modes/year.js';
import { AWARDS, bestAwards, COMFORT } from '../src/sim/awards.js';
import { ICONS } from '../../../shared/stage.js';
import { goTo, match, play, until } from './content-helpers.mjs';

const total = (plan) => plan.reduce((n, r) => n + r.ms, 0);

test('a whole year takes 6:19, a short one about three minutes, no contest twice', () => {
  for (let seed = 1; seed < 40; seed++) {
    const year = planFor(newMatch({ seed }), { length: 'year' }), short = planFor(newMatch({ seed }), { length: 'short' });
    assert.equal(total(year), 379000);
    assert.deepEqual(year.filter((r) => r.kind === 'season').map((r) => r.season), [0, 1, 2, 3]);
    assert.ok(total(short) > 150000 && total(short) < 200000, 'short year ' + total(short));
    const seasons = short.filter((r) => r.kind === 'season').map((r) => r.season);
    assert.ok(seasons.length === 2 && seasons[0] < 2 && seasons[1] > 1);
    const games = year.filter((r) => r.kind === 'contest').map((r) => r.contest);
    assert.equal(new Set(games).size, 3);
    assert.ok(games.every((id) => CONTEST_IDS.includes(id)));
    assert.equal(year.filter((r) => r.last).length, 1);
    assert.equal(year.at(-1).ms, CLOCK.finalCountMs);
    for (const [i, r] of year.entries()) if (r.kind === 'pick') assert.equal(r.season, year[i + 1].season, 'cards are for the coming season');
  }
});

test('people vote, cousins follow, a changed mind counts, nonsense is refused', () => {
  const g = match({ people: [{ seat: 'a', house: 0 }, { seat: 'b', house: 1 }, { seat: 'c', house: 1 }] }), { m } = g;
  goTo(g, 'pick');
  assert.deepEqual(m.vote.cards, cardsFor(1));
  const [a, b, c] = ['a', 'b', 'c'].map((s) => m.bodies.find((o) => o.seat === s)), cards = m.vote.cards;
  assert.throws(() => modeAction(g, a, 'vote', { card: 'castle' }));
  assert.throws(() => modeAction(g, a, 'release', { power: 0.8 }));
  modeAction(g, a, 'vote', { card: cards[0] });
  modeAction(g, a, 'vote', { card: cards[2] });
  modeAction(g, b, 'vote', { card: cards[0] });
  modeAction(g, c, 'vote', { card: cards[1] });
  play(g, 3500);
  const mate = m.bodies.find((o) => o.house === 0 && !o.seat);
  assert.equal(m.vote.votes[mate.id], cards[2], 'the cousin agrees with the person');
  assert.equal(m.vote.done[0], cards[2]);
  assert.ok([cards[0], cards[1]].includes(m.vote.done[1]), 'a draw is drawn');
  assert.ok(m.vote.done[2], 'a house of cousins decides alone');
  assert.throws(() => modeAction(g, a, 'vote', { card: cards[1] }), /decided/);
  until(g, () => m.kind === 'season');
  assert.equal(m.vote, null);
  assert.equal(m.homes.find((h) => h.house === 0).site.id, cards[2]);
  assert.ok(m.homes.every((h) => h.site));
  assert.throws(() => modeAction(g, a, 'vote', { card: cards[1] }));
});

test('nobody votes: the cousins choose in time', () => {
  const g = match({ people: [{ seat: 'a', house: 0 }] }), { m } = g;
  goTo(g, 'pick');
  until(g, () => m.kind === 'season');
  assert.ok(m.homes.every((h) => cardsFor(1).includes(h.site?.id)));
});

test('One Village: a met demand keeps the hearth, a missed one puts it out, three end the run', () => {
  const g = match({ mode: 'village', people: [{ seat: 'a', house: 0 }], size: 3, houses: 1 }), { m } = g;
  assert.equal(m.homes.every((h) => h.house === 0), true);
  goTo(g, 'season');
  assert.equal(m.demand.id, 'animals');
  assert.equal(m.demand.need, DEMANDS[0].need(3));
  // Everybody home at the bell
  m.t1 = g.now + 40;
  m.animals.forEach((a, i) => {
    const f = g.ground.map.homes[i % 3].fold;
    Object.assign(a, { x: f.x + (i % 5) - 2, z: f.z + (i % 4) - 1.5, fold: i % 3, mode: 'graze', until: g.now + 9000 });
  });
  play(g, 80);
  assert.equal(m.kind, 'count');
  assert.deepEqual(m.demand.past, ['kept']);
  assert.equal(m.homes.filter((h) => h.dark).length, 0);
  for (let i = 0; i < 3; i++) {
    goTo(g, 'season');
    const want = DEMANDS[m.season].id;
    assert.equal(m.demand.id, want);
    if (want === 'alive') for (const a of m.animals.slice(0, 18)) Object.assign(a, { mode: 'lost', fold: -1 });
    for (const h of m.homes) Object.assign(h, { stack: 0 });
    m.demand.need = Math.max(m.demand.need, want === 'alive' ? 12 : 1);
    g.next();
    assert.equal(m.demand.past.at(-1), 'missed', want);
    assert.equal(m.homes.filter((h) => h.dark).length, i + 1);
  }
  assert.equal(m.plan.length, 0, 'the run is over');
  g.next();
  const r = resultsOf(g);
  assert.equal(r.winner, -1);
  assert.equal(r.kept, false);
  assert.equal(r.gen, 1);
  assert.deepEqual(r.demandMissed, ['wheels', 'bundles', 'alive']);
});

test('generations get harder, from the ninth on two troubles at once', () => {
  assert.deepEqual(modsOf(1), []);
  for (let gen = 2; gen <= 8; gen++) assert.deepEqual(modsOf(gen), GENERATIONS[gen - 1].mods);
  for (let gen = 9; gen < 30; gen++) {
    const mods = modsOf(gen, 7);
    assert.equal(new Set(mods).size, 2);
    assert.deepEqual(mods, modsOf(gen, 7), 'the same for a new host');
  }
  const early = newMatch({ mode: 'village', gen: 2, seed: 3 });
  assert.equal(total(planFor(early, {})), 379000 - 12000, 'the storm comes early');
  const kept = match({ mode: 'village', people: [{ seat: 'a', house: 0 }], size: 3, houses: 1, gen: 4 });
  kept.m.plan.length = 0;
  kept.next();
  assert.equal(resultsOf(kept).gen, 5);
  const late = match({ mode: 'village', people: [{ seat: 'a', house: 0 }], size: 3, houses: 1, gen: 12 });
  goTo(late, 'season');
  assert.equal(late.m.demand.need, Math.round(DEMANDS[0].need(3) * 1.4));
});

test('Sheep Thieves: six bells, five different cards, over at 50', () => {
  const g = match({ mode: 'thieves', houses: 2, size: 1, people: [{ seat: 'a', house: 0 }, { seat: 'b', house: 1 }] }), { m } = g, cards = [], bells = [];
  assert.equal(m.animals.filter((a) => a.kind === 'ewe').length, THIEVES.ewes);
  assert.equal(m.plan.filter((r) => r.kind === 'season').length + (m.kind === 'season' ? 1 : 0), 6);
  g.emit = (name, d) => {
    if (name === 'card') cards.push(d.id);
    if (name === 'bank' && d.why === 'bell') bells.push(d.n);
  };
  let lambs = 0;
  until(g, () => {
    lambs = Math.max(lambs, m.animals.filter((a) => a.kind === 'lamb').length);
    // Five ewes and Zvonko stay in the first fold
    if (m.kind === 'season') m.animals.filter((a) => a.kind !== 'bato').slice(-6).forEach((a, i) => {
      const p = m.homes.findIndex((h) => h.house === 0), f = g.ground.map.homes[p].fold;
      Object.assign(a, { x: f.x - 1.5 + (i % 3), z: f.z - 1 + (i % 2), fold: p, mode: 'graze', until: g.now + 5000 });
    });
    return g.over;
  }, 260000);
  assert.equal(lambs, 0);
  assert.equal(new Set(cards).size, cards.length, 'no card twice: ' + cards);
  assert.ok(cards.length >= 4, 'cards ' + cards);
  assert.ok(bells.every((n) => n < 20), 'thieves prices ' + bells);
  assert.equal(resultsOf(g).winner, 0);
});

test('a tie is settled by the golden lamb, or by more sheep', () => {
  for (const carried of [true, false]) {
    const g = match({ houses: 3 }), { m } = g, seen = [];
    goTo(g, 'season', 3);
    g.emit = (name) => seen.push(name);
    m.homes.forEach((h) => (h.stack = 0));
    m.animals.forEach((a) => Object.assign(a, { fold: -1, x: 0, z: 0, mode: 'graze', until: g.now + 1e6 }));
    m.houseList.forEach((h, i) => (h.banked = i < 2 ? 90 : 40));
    g.next();
    assert.equal(m.kind, 'count');
    assert.deepEqual(tied(m), [0, 1]);
    until(g, () => m.kind === 'golden');
    assert.ok(seen.includes('golden'));
    const a = m.animals.find((o) => o.id === GOLDEN_ID), p = m.homes.findIndex((h) => h.house === 1), f = g.ground.map.homes[p].fold;
    for (const b of m.bodies) b.seat = 'still' + b.id;
    if (carried) {
      play(g, 1000);
      Object.assign(a, { x: f.x, z: f.z, mode: 'graze', until: g.now + 9000 });
    } else {
      Object.assign(a, { mode: 'graze', until: g.now + 1e6 });
      Object.assign(m.animals[0], { x: f.x, z: f.z, mode: 'graze', until: g.now + 1e6 });
    }
    until(g, () => g.over, 30000);
    assert.equal(tied(m).length, 1);
    assert.equal(resultsOf(g).winner, 1);
    assert.equal(m.animals.some((o) => o.id === GOLDEN_ID), false);
  }
});

test('a vote and a tie survive a change of host', () => {
  const g = match({ people: [{ seat: 'a', house: 0 }] }), { m } = g;
  goTo(g, 'pick');
  modeAction(g, m.bodies.find((b) => b.seat), 'vote', { card: m.vote.cards[1] });
  play(g, 500);
  const saved = JSON.parse(JSON.stringify(saveMatch(m))), m2 = reviveMatch(saved, null, packSnapshot(m)), g2 = match.from(m2, g.now);
  assert.equal(Object.keys(m2.vote.votes).length, 1);
  until(g2, () => m2.kind === 'season');
  assert.equal(m2.homes.find((h) => h.house === 0).site.id, cardsFor(1)[1]);
});

test('one award per person, no title twice, texts and icons exist', () => {
  for (const a of [...AWARDS, ...COMFORT]) assert.ok(ICONS[a.icon], a.title + ' has no icon ' + a.icon);
  for (const a of AWARDS) for (const n of [1, 7]) assert.ok(a.text(n).length > 8 && a.text(n).length < 60);
  const six = Array.from({ length: 6 }, (_, i) => newBody({ id: i, seat: 's' + i, house: i % 3 }));
  assert.equal(bestAwards({ bodies: six }).length, 6);
  assert.equal(new Set(bestAwards({ bodies: six }).map((a) => a.title)).size, 6, 'six lazy people, six different comforts');
  six.forEach((b) => (b.stats = { shouts: 40, hits: 9 }));
  assert.equal(new Set(bestAwards({ bodies: six }).map((a) => a.title)).size, 6);
  six[3].stats = { stolen: 9, shouts: 45 };
  const list = bestAwards({ bodies: [...six, newBody({ id: 9, stats: { stolen: 20 } })] });
  assert.equal(list.length, 6, 'cousins get none');
  assert.equal(list.find((a) => a.player === 's3').title, 'Sheep Thief');
  assert.ok(list.every((a) => a.player && a.icon && a.title && a.text));
});
