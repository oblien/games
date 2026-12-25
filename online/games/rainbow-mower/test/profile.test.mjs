// Progress, levels and storage: fresh, saved, broken, conflict, refused. Plus the pure helpers of the interface.
import test from 'node:test';
import assert from 'node:assert/strict';
import { KEY, clean, createProfile, levelOf, matchXp, merge, unlockedBetween } from '../src/profile.js';
import { HATS, HORNS, LAWN, MAX_LEVEL, xpFor } from '../src/content.js';

/** Storage with revisions like the platform: a stale revision fails with code "conflict". */
function fakeStorage(value, { refuse = '' } = {}) {
  let doc = value === undefined ? null : { key: KEY, value: structuredClone(value), revision: 'r1' }, n = 1;
  const s = {
    writes: 0, reads: 0,
    get doc() {
      return doc;
    },
    put(v) {
      doc = { key: KEY, value: structuredClone(v), revision: 'r' + ++n };
    },
    async get() {
      s.reads++;
      if (refuse === 'get') throw Object.assign(Error('no'), { code: 'unavailable' });
      return doc && structuredClone(doc);
    },
    async set(key, v, revision) {
      assert.equal(key, KEY);
      assert.notEqual(revision, undefined, 'the platform wants null or a revision');
      if (refuse === 'set') throw Object.assign(Error('no'), { code: 'quota' });
      if ((doc?.revision ?? null) !== revision) throw Object.assign(Error('stale'), { code: 'conflict' });
      s.writes++;
      s.put(v);
      return { key, revision: doc.revision };
    },
  };
  return s;
}
const row = (slot, more = {}) => ({ slot, seat: 's' + slot, name: 'P' + slot, color: slot, share: 20, coins: 100, stolen: 3, loops: 2, award: 'fan', n: 5, best: 4.5, robbed: -1, ...more });
const match = (more = {}) => ({ title: '', subtitle: '', mode: 'rumble', winners: [0], team: -1, stars: 0, rows: [row(0), row(1, { share: 11.4 })], ...more });

test('a new player starts with defaults and the first save creates the document', async () => {
  const storage = fakeStorage(), p = createProfile({ storage }, { wait: 0 });
  const { settings } = p.data;
  await p.ready;
  assert.deepEqual(p.data.settings, { shake: true, motion: true, patterns: false, left: false });
  assert.equal(p.progress.level, 1);
  p.save({ settings: { left: true }, look: [3, 2, 0, 0, 0, 0, 0] });
  await p.flush();
  assert.equal(p.data.settings, settings, 'the settings object is shared with the view and must stay the same');
  assert.equal(settings.left, true);
  assert.equal(storage.doc.value.settings.left, true);
  assert.deepEqual(storage.doc.value.look, [3, 2, 0, 0, 0, 0, 0]);
  assert.ok(JSON.stringify(storage.doc.value).length < 4000);
});

test('a saved profile comes back into the same objects', async () => {
  const storage = fakeStorage({ v: 1, xp: 330, look: [1, 1, 1, 0, 2, 0, 0], hints: { sell: 1, junk: 1 }, settings: { shake: false }, totals: { wins: 4 }, stars: { cinder: 2 }, bestLoop: 6.2 });
  const p = createProfile({ storage }), { data } = p, { settings } = data;
  await p.ready;
  assert.equal(p.data, data);
  assert.equal(data.settings, settings);
  assert.deepEqual(settings, { shake: false, motion: true, patterns: false, left: false });
  assert.equal(data.xp, 330);
  assert.equal(p.progress.level, 3); // 100 + 125 = 225, 105 into level 3
  assert.deepEqual(data.hints, { sell: 1 });
  assert.equal(data.stars.cinder, 2);
  assert.equal(p.status, 'ok');
});

test('a broken document never breaks the game', async () => {
  for (const bad of [null, 7, 'x', [], { v: 1, xp: 'NaN', look: 'no', hints: 3, settings: [1], totals: null, stars: { '<b>': 9, moat: 99 }, bestLoop: -4 }]) {
    const p = createProfile({ storage: fakeStorage(bad) });
    await p.ready;
    assert.equal(p.data.xp, 0);
    assert.deepEqual(p.data.look, [0, 0, 0, 0, 0, 0, 0]);
    assert.equal(p.data.settings.motion, true);
    assert.ok(!('<b>' in p.data.stars));
    assert.ok((p.data.stars.moat ?? 0) <= 3);
  }
});

test('a profile of a newer version is left alone', async () => {
  const storage = fakeStorage({ v: 9, xp: 5000, magic: true }), p = createProfile({ storage }, { wait: 0 });
  await p.ready;
  p.save({ settings: { shake: false } });
  await p.flush();
  assert.equal(storage.writes, 0);
  assert.equal(storage.doc.value.magic, true);
  assert.equal(p.status, 'off');
});

test('conflict: read again, keep the higher totals of both, write once more', async () => {
  const storage = fakeStorage({ v: 1, xp: 100, totals: { wins: 1, matches: 3 }, stars: { moat: 1 } }), p = createProfile({ storage }, { wait: 0 });
  await p.ready;
  storage.put({ v: 1, xp: 900, totals: { wins: 5, matches: 2 }, stars: { moat: 3 }, hints: { loop: 1 }, settings: { left: true } }); // the other device
  p.finish({ results: match(), slot: 0, id: 4, at: 1000 });
  await p.flush();
  const v = storage.doc.value;
  assert.equal(v.xp, 900);
  assert.equal(v.totals.wins, 5);
  assert.equal(v.totals.matches, 4);
  assert.equal(v.stars.moat, 3);
  assert.equal(v.hints.loop, 1);
  assert.equal(v.settings.left, false, 'the choices of this device stay');
  assert.equal(p.data.xp, 900);
  assert.equal(p.status, 'ok');
});

test('refused storage: the game goes on and says it once', async () => {
  for (const game of [{ storage: fakeStorage(undefined, { refuse: 'get' }) }, { storage: fakeStorage(undefined, { refuse: 'set' }) }, {}, undefined]) {
    const p = createProfile(game, { wait: 0 }), said = [];
    p.on((what) => what === 'off' && said.push(what));
    await p.ready;
    for (let i = 0; i < 3; i++) {
      p.save({ settings: { shake: !!(i % 2) } });
      await p.flush();
    }
    assert.deepEqual(said, ['off']);
    assert.equal(p.data.settings.shake, false);
    assert.ok(p.finish({ results: match(), slot: 1, id: 1, at: 5 }));
    assert.ok(p.data.xp > 60);
  }
});

test('many changes in a row are one write', async () => {
  const storage = fakeStorage(), p = createProfile({ storage }, { wait: 40 });
  await p.ready;
  p.save({ settings: { left: true } });
  await new Promise((r) => setTimeout(r, 10));
  for (let i = 0; i < 20; i++) p.save({ hints: { drive: 1 } });
  assert.ok(storage.writes <= 1);
  await new Promise((r) => setTimeout(r, 90));
  assert.equal(storage.writes, 2);
  assert.equal(storage.doc.value.hints.drive, 1);
});

test('a choice made before the document arrived is kept', async () => {
  const storage = fakeStorage({ v: 1, xp: 500, settings: { left: true } }), p = createProfile({ storage }, { wait: 0 });
  p.save({ settings: { shake: false } });
  await p.ready;
  assert.equal(p.data.xp, 500);
  assert.equal(p.data.settings.shake, false);
  await p.flush();
  assert.equal(storage.doc.value.xp, 500);
});

test('a match counts once, also after a reload while the results are up', async () => {
  const storage = fakeStorage(), p = createProfile({ storage }, { wait: 0 }), at = 1.7e12;
  await p.ready;
  const got = p.finish({ results: match(), slot: 0, id: 3, at });
  assert.equal(got.xp.total, 60 + 40 + 30 + 15);
  assert.equal(got.after.level, 2);
  assert.ok(got.bestLoop);
  assert.equal(p.finish({ results: match(), slot: 0, id: 3, at }), null);
  await p.flush();
  const again = createProfile({ storage }, { wait: 0 });
  await again.ready;
  assert.equal(again.finish({ results: match(), slot: 0, id: 3, at }), null);
  assert.ok(again.finish({ results: match(), slot: 0, id: 4, at: at + 200000 }));
  assert.ok(again.finish({ results: match(), slot: 0, id: 3, at: at + 9e6 }), 'another room uses the same number later');
  assert.equal(p.finish({ results: match(), slot: 7, id: 9, at }), null, 'spectators get nothing');
});

test('XP per mode', () => {
  assert.deepEqual(matchXp(match(), 1), { finish: 60, lawn: 23, win: 0, award: 15, total: 98, won: false });
  const feud = match({ mode: 'feud', winners: [0], team: 1 });
  assert.equal(matchXp(feud, 0, { wins: [1, 2] }).win, 60);
  assert.equal(matchXp(feud, 1, { wins: [1, 2] }).win, 30);
  assert.equal(matchXp(match({ mode: 'garden', stars: 3 }), 1).total, 180);
  assert.equal(matchXp(match({ mode: 'garden', stars: 0 }), 1).total, 60);
});

test('levels: 30 of them, each unlock is reachable', () => {
  assert.equal(levelOf(0).level, 1);
  assert.equal(levelOf(99).level, 1);
  assert.equal(levelOf(100).level, 2);
  let sum = 0;
  for (let l = 1; l < MAX_LEVEL; l++) sum += xpFor(l);
  assert.equal(levelOf(sum).level, MAX_LEVEL);
  assert.equal(levelOf(sum - 1).level, MAX_LEVEL - 1);
  assert.equal(levelOf(1e9).level, MAX_LEVEL);
  assert.deepEqual(unlockedBetween(1, 2).map((u) => u.item.id), ['straw']);
  assert.ok(unlockedBetween(1, MAX_LEVEL).length >= HATS.length + HORNS.length - 4);
});

test('merge keeps the higher numbers of both', () => {
  const m = merge({ xp: 5, totals: { wins: 9 }, look: [1] }, { xp: 7, totals: { wins: 2, loops: 4 }, look: [2] });
  assert.equal(m.xp, 7);
  assert.equal(m.totals.wins, 9);
  assert.equal(m.totals.loops, 4);
  assert.equal(m.look[0], 1);
  assert.deepEqual(clean(m), m);
});

test('interface helpers', async () => {
  const { barLayout, clock, nextPick, short, inkOn, percent } = await import('../src/ui/util.js');
  assert.equal(clock(180), '3:00');
  assert.equal(clock(59.2), '1:00');
  assert.equal(clock(0), '0:00');
  assert.equal(short('Bartholomew the Great', 10), 'Bartholom.');
  assert.equal(short('Max', 10), 'Max');
  assert.equal([...short('🐝🐝🐝🐝🐝🐝', 4)].length, 4);
  assert.equal(percent(0.114), 11);
  assert.deepEqual(nextPick(0), { part: 0, left: 110 });
  assert.equal(nextPick(1e6), null);
  for (const c of LAWN) assert.match(inkOn(c.tip), /^#/);
  const eight = barLayout([0.4, 0.3, 0.1, 0.05, 0.05, 0, 0, 0].map((share, slot) => ({ slot, share })), 0.1);
  assert.equal(eight.length, 9);
  for (const q of eight.slice(0, 8)) assert.ok(q.width >= 5.5);
  assert.ok(Math.abs(eight.reduce((s, q) => s + q.width, 0) - 100) < 1e-6);
  assert.deepEqual(eight.map((q) => q.left), [...eight.map((q) => q.left)].sort((a, b) => a - b));
  assert.equal(barLayout([], 1)[0].width, 100);
});
