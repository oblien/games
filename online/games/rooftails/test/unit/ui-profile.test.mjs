// The profile: documents of the first Rooftails, levels, looks, awards, two devices at once.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AWARDS, COATS, LOOK_KEYS, TAUNTS, levelOf } from '../../src/core/tables.js';
import { FINISH_XP, NO_TITLE, choose, createProfile, createRack, looksOf, merge, readCoats, record, unlocked, upgrade } from '../../src/ui/profile.js';

test('an old profile keeps its wins, rounds and coat', () => {
  const p = upgrade({ wins: 12, rounds: 40, coat: 2 });
  assert.deepEqual([p.schema, p.wins, p.rounds, p.coat, p.xp], [2, 12, 40, 2, 0]);
  assert.deepEqual(upgrade(p), p);
  assert.equal(looksOf(p)[0], 2);
});
test('broken documents become a fresh, valid one', () => {
  for (const bad of [null, 5, 'x', [], { wins: -3, rounds: 'many', coat: 99, xp: NaN, looks: [1], awards: { nope: 3, worker: -1 }, options: { sensitivity: 99, music: 'loud' } }]) {
    const p = upgrade(bad), looks = looksOf(p);
    assert.equal(looks.length, LOOK_KEYS.length);
    assert.ok(looks.every((v) => Number.isInteger(v) && v >= 0 && v < 64));
    assert.deepEqual([p.wins, p.xp, p.options.sensitivity, Object.keys(p.awards).length], [0, 0, 1, 0]);
  }
});
test('levels unlock looks, awards unlock titles, locked things cannot be worn', () => {
  const p = upgrade({}), rich = upgrade({ xp: 1e5, awards: { worker: 3, critic: 2 } });
  assert.equal(levelOf(174).level, 1);
  assert.equal(levelOf(175).level, 2);
  assert.ok(unlocked(p, 'coat', 0) && !unlocked(p, 'coat', COATS.length - 1) && unlocked(rich, 'coat', COATS.length - 1));
  assert.equal(choose(p, 'coat', 9).coat, 0);
  assert.equal(choose(rich, 'coat', 9).coat, 9);
  const worker = AWARDS.findIndex((a) => a.id === 'worker'), critic = AWARDS.findIndex((a) => a.id === 'critic');
  assert.ok(unlocked(rich, 'title', worker) && !unlocked(rich, 'title', critic) && unlocked(p, 'title', NO_TITLE));
  assert.equal(looksOf(upgrade({ looks: { title: worker } }))[7], NO_TITLE);
  assert.equal(looksOf(p)[6], TAUNTS.findIndex((t) => t.id === 'whistle'));
});
test('a round adds experience once, finishing adds 30, level-ups say what is new', () => {
  const a = record(upgrade({ xp: 100 }), { points: 60, won: true, awards: ['worker'] });
  assert.deepEqual([a.profile.rounds, a.profile.wins, a.profile.xp, a.profile.awards.worker, a.level], [1, 1, 160, 1, 1]);
  const b = record(a.profile, { points: 10, finished: true });
  assert.equal(b.profile.xp, 170 + FINISH_XP);
  assert.equal(b.level, 2);
  assert.ok(b.news.some((n) => n.key === 'taunt' && n.name === 'Sad trombone'));
  const c = record(upgrade({ awards: { ghost: 2 } }), { awards: ['ghost'] });
  assert.deepEqual(c.news, [{ key: 'title', index: AWARDS.findIndex((x) => x.id === 'ghost'), name: 'Poltergeist' }]);
});
test('two devices: numbers add up, my own choices stay', () => {
  const saved = upgrade({ wins: 5, rounds: 10, xp: 500, awards: { worker: 1 } }), mine = { ...choose(record(saved, { points: 40, won: true }).profile, 'coat', 3) }, other = upgrade({ wins: 7, rounds: 13, xp: 700, coat: 1, awards: { worker: 2, ghost: 1 }, seen: { move: 2 } }), m = merge(other, mine, saved);
  assert.deepEqual([m.wins, m.rounds, m.xp, m.coat, m.awards.worker, m.awards.ghost, m.seen.move], [8, 14, 740, 3, 2, 1, 2]);
});

/** game.storage with revisions, as on ONVO */
function store(value = null) {
  let doc = { value, revision: value ? 'r0' : null }, n = 0;
  return {
    writes: 0, get doc() { return doc; }, put(v) { doc = { value: v, revision: 'x' + ++n }; },
    async get() { return structuredClone(doc); },
    async set(key, v, revision) {
      if (key !== 'profile' || revision !== doc.revision) throw Object.assign(Error('conflict'), { code: 'conflict' });
      this.writes++;
      return structuredClone((doc = { value: structuredClone(v), revision: 'r' + ++n }));
    },
  };
}
test('loads, saves after a round with one write, survives a conflict', async () => {
  const storage = store({ wins: 1, rounds: 2, coat: 1 }), profile = createProfile({ game: { storage }, delay: 1 });
  await profile.ready;
  assert.equal(profile.value.coat, 1);
  profile.change((p) => record(p, { points: 50, won: true }).profile, true);
  await new Promise((r) => setTimeout(r, 10));
  assert.equal(storage.writes, 1);
  assert.deepEqual([storage.doc.value.wins, storage.doc.value.rounds, storage.doc.value.schema], [2, 3, 2]);
  storage.put({ ...storage.doc.value, rounds: 9, wins: 5 }); // the other tab
  profile.change((p) => record(p, { points: 5 }).profile, true);
  await new Promise((r) => setTimeout(r, 10));
  assert.deepEqual([storage.doc.value.rounds, storage.doc.value.wins], [10, 5]);
});
test('changes made before the profile has loaded are not lost', async () => {
  const storage = store({ wins: 1, rounds: 2, coat: 0, xp: 300 }), profile = createProfile({ game: { storage }, delay: 1 });
  profile.change((p) => record(p, { points: 50 }).profile);
  await profile.ready;
  await new Promise((r) => setTimeout(r, 10));
  assert.deepEqual([profile.value.xp, profile.value.rounds, storage.doc.value.xp], [350, 3, 350]);
});
test('without storage everything works and nobody is told twice', async () => {
  let told = 0;
  const broken = { storage: { get: async () => { throw Error('offline'); }, set: async () => { throw Error('offline'); } } }, profile = createProfile({ game: broken, delay: 1, onError: () => told++ });
  await profile.ready;
  profile.change((p) => ({ ...p, xp: 5 }), true);
  await new Promise((r) => setTimeout(r, 5));
  profile.change((p) => ({ ...p, xp: 6 }), true);
  await new Promise((r) => setTimeout(r, 5));
  assert.deepEqual([profile.value.xp, told], [6, 1]);
  await createProfile({ game: {} }).ready;
});
test('the room collection gets eight small numbers, once, and old entries still read', async () => {
  assert.deepEqual(readCoats(3), [3, 0, 0, 0, 0, 0, 3, NO_TITLE]);
  assert.equal(readCoats([1, 2]), null);
  const sets = [], game = { snapshot: { connection: 'connected', session: 's', self: 'p1', owners: { p1: 'o1' }, collections: [{ name: 'coats' }] }, roomData: () => ({ get: async () => null, set: async (...a) => (sets.push(a), { revision: 'a' }) }) }, publish = createRack(game);
  await publish([1, 0, 0, 0, 0, 0, 3, 63]);
  await publish([1, 0, 0, 0, 0, 0, 3, 63]);
  assert.deepEqual(sets, [['o1', [1, 0, 0, 0, 0, 0, 3, 63], null]]);
  await createRack({ snapshot: { connection: 'solo' } })([1]);
});
