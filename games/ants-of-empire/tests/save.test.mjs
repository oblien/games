// Checks saving: smaller battles, and what happens when ONVO is slow or refuses.
// Run from the repository folder: node --test games/ants-of-empire/tests/save.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createBattle, advance, command, spawn, restore, isUnit } from '../assets/rules.js';
import { PAIRS, homeOf, groundOf } from '../assets/field.js';
import { pack, unpack, bytes, Slot, LIMIT } from '../assets/save.js';
console.warn = () => {};

const copy = (v) => JSON.parse(JSON.stringify(v));
const error = (code) => Object.assign(Error(code), { code });
const settle = (slot) => slot.done;

// Every colony full of ants and buildings, all on their way to the middle.
function crowded() {
  const s = createBattle(1, 'Hard', 4, PAIRS),
    { limit, size } = groundOf(s);
  for (let team = 0; team < 4; team++) {
    const home = homeOf(s, team),
      place = (i, near, step) => ({
        x: home.x + Math.cos(i * 2.4) * (near + Math.sqrt(i) * step),
        z: home.z + Math.sin(i * 2.4) * (near + Math.sqrt(i) * step),
      });
    for (let i = s.entities.filter((e) => e.team === team && isUnit(e.kind)).length; i < limit; i++)
      spawn(s, team, ['soldier', 'spitter', 'guardian', 'wasp', 'worker'][i % 5], place(i, 9, 1.6));
    for (let i = 0; i < 22; i++)
      spawn(s, team, ['nursery', 'farm', 'barracks', 'tower', 'shrine'][i % 5], place(i, 12, 2.2)).progress = 1;
    const ids = s.entities.filter((e) => e.team === team && isUnit(e.kind)).map((e) => e.id);
    command(s, { type: 'attackMove', ids, point: { x: size / 2, z: size / 2 } });
  }
  for (let i = 0; i < 120; i++) advance(s, 0.05);
  return s;
}

test('a full battle of four fits in one ONVO document', () => {
  const s = crowded(),
    before = bytes(copy(s)),
    after = bytes(copy(pack(s)));
  assert.ok(s.entities.filter((e) => isUnit(e.kind)).length > 200);
  assert.ok(after < LIMIT * 0.8, after + ' bytes');
  assert.ok(after < before * 0.75, after + ' of ' + before);
});

test('packing loses nothing and the battle goes on the same way', () => {
  const s = crowded(),
    plain = copy(s),
    packed = unpack(copy(pack(s)));
  assert.equal(JSON.stringify(packed), JSON.stringify(plain));
  const a = restore(plain),
    b = restore(packed);
  for (let i = 0; i < 200; i++) (advance(a, 0.05), advance(b, 0.05));
  assert.equal(JSON.stringify(a), JSON.stringify(b));
});

test('odd values survive packing', () => {
  const row = (i) => ({ i, list: [], none: null, deep: { a: [1, { b: i }] }, text: 'نملة', ...(i % 2 && { extra: false }) });
  for (const v of [null, 0, '', [], {}, [1, 'a', null], [[1], [2]], Array.from({ length: 9 }, (_, i) => row(i))])
    assert.deepEqual(unpack(copy(pack(v))), v);
  assert.deepEqual(pack({ a: undefined, b: 1 }), { b: 1 });
});

// A small ONVO: documents with revisions, and a list of errors to give first.
function onvo(value) {
  let count = 0;
  const box = {
    doc: value === undefined ? null : { value, revision: 'r' + count },
    errors: [],
    sets: 0,
    running: 0,
    most: 0,
    async get() {
      if (box.readErrors?.length) throw error(box.readErrors.shift());
      return copy(box.doc);
    },
    async set(key, value, revision) {
      (box.sets++, (box.most = Math.max(box.most, ++box.running)));
      await new Promise((ok) => setTimeout(ok, 2));
      box.running--;
      const e = box.errors.shift();
      if (e && e !== 'lost') throw error(e);
      if ((box.doc?.revision ?? null) !== revision) throw error('conflict');
      box.doc = { value: copy(value), revision: 'r' + ++count };
      if (e) throw error('timeout');
      return { revision: box.doc.revision };
    },
    other(value) {
      box.doc = { value, revision: 'other' + ++count };
    },
  };
  return box;
}
const slot = (options = {}) => new Slot('battle', { clash: () => assert.fail('no clash expected'), wait: 1, ...options });

test('saves one after the other and skips the ones in between', async () => {
  const box = onvo(),
    s = slot();
  assert.equal(await s.load(box), undefined);
  for (let n = 1; n <= 20; n++) s.put({ n });
  await settle(s);
  assert.equal(box.doc.value.n, 20);
  assert.equal(box.most, 1);
  assert.ok(box.sets <= 2, box.sets + ' writes');
});

test('tries again when ONVO is busy, and stops when it refuses', async () => {
  const box = onvo(),
    said = [],
    s = slot({ trouble: (code) => said.push(code) });
  await s.load(box);
  box.errors = ['rate_limited', 'storage_unavailable', 'timeout'];
  s.put({ n: 1 });
  await settle(s);
  assert.equal(box.doc.value.n, 1);
  box.errors = ['quota_exceeded'];
  s.put({ n: 2 });
  await settle(s);
  assert.deepEqual([said, box.doc.value.n], [['quota_exceeded'], 1]);
  s.put({ n: 3 });
  await settle(s);
  assert.equal(box.doc.value.n, 3);
});

test('a save that arrived but timed out is not a clash', async () => {
  const box = onvo(),
    s = slot();
  await s.load(box);
  box.errors = ['lost'];
  s.put({ n: 1 });
  await settle(s);
  assert.deepEqual([box.sets, box.doc.value.n], [1, 1]);
  s.put({ n: 2 });
  await settle(s);
  assert.equal(box.doc.value.n, 2);
});

test('another device is never covered without asking', async () => {
  for (const keep of ['mine', 'other']) {
    const box = onvo({ n: 0 }),
      asked = [];
    const s = slot({ clash: async (theirs, mine) => (asked.push(theirs.n, mine.n), keep === 'mine' ? mine : undefined) });
    await s.load(box);
    box.other({ n: 50 });
    s.put({ n: 1 });
    await settle(s);
    assert.deepEqual(asked, [50, 1]);
    assert.equal(box.doc.value.n, keep === 'mine' ? 1 : 50);
    s.put({ n: 2 });
    await settle(s);
    assert.deepEqual([asked.length, box.doc.value.n], [2, 2]);
  }
});

test('when the first reading failed, it looks before it writes', async () => {
  const box = onvo({ n: 7 }),
    asked = [];
  box.readErrors = ['timeout', 'timeout'];
  const s = slot({ clash: (theirs) => void asked.push(theirs.n) });
  await assert.rejects(s.load(box));
  s.storage = box;
  s.put({ n: 1 });
  await settle(s);
  assert.deepEqual([asked, box.doc.value.n, box.sets], [[7], 7, 0]);
});

test('a save from a later version of the game is left alone', async () => {
  const box = onvo({ schema: 9, n: 7 }),
    s = slot();
  await s.load(box);
  s.put({ n: 1 });
  await settle(s);
  assert.deepEqual([box.sets, box.doc.value.n], [0, 7]);
});
