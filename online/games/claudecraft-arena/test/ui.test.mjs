// Interface logic without a DOM: progress, hints, sentences, icons.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ABILITIES, STRIKE_ICONS } from '../src/data/abilities.js';
import { AWARDS, HATS, levelCost, levelOf } from '../src/data/awards.js';
import { BOONS, TWISTS } from '../src/data/boons.js';
import { CLASS_IDS } from '../src/data/classes.js';
import { COMBOS, MARK_IDS } from '../src/data/marks.js';
import * as strings from '../src/data/strings.js';
import { emptyFrame, EVENTS, LINES } from '../src/protocol.js';
import { COLUMNS, ICONS, ROWS } from '../src/ui/icons.js';
import { addMatch, createProfile, fresh, mergeProfiles, readProfile, unlocked } from '../src/ui/profile.js';
import { createHints, ENOUGH, HINT_IDS } from '../src/ui/hints.js';
import { awardLine, banner, createWatcher, feed, nightLine, sign } from '../src/ui/story.js';

const { TEXT, fill } = strings;
const every = (value, path, fn) => {
  if (typeof value === 'string') fn(value, path);
  else if (value && typeof value === 'object') for (const key in value) every(value[key], path + '.' + key, fn);
};

test('every icon named in the data is in the atlas', () => {
  const names = [...Object.values(ABILITIES).map((a) => a.icon), ...Object.values(STRIKE_ICONS), ...BOONS.map((b) => b.icon), ...TWISTS.map((t) => t.icon), ...AWARDS.map((a) => a.icon), 'brytfri', 'krigsbrol', 'forvandling'];
  for (const name of names) assert.ok(name in ICONS, 'missing icon ' + name);
  for (const [name, cell] of Object.entries(ICONS)) assert.ok(cell >= 0 && cell < COLUMNS * ROWS, name);
  assert.equal(new Set(Object.values(ICONS)).size, Object.keys(ICONS).length, 'two icons share a cell');
});

test('hints are short and exist for every rule and both kinds of control', () => {
  for (const id of HINT_IDS) assert.equal(TEXT.hints[id]?.length, 2, id);
  for (const [id, lines] of Object.entries(TEXT.hints)) for (const line of lines) assert.ok(line.trim().split(/\s+/).length <= 6, id + ': ' + line);
});

test('no forbidden names and no braces that nobody fills', () => {
  const banned = /world of|warcraft|blizzard|horde|alliance|polymorph|hearthstone|frostbolt|storm spirit|shadowstep|kidney shot/i;
  const known = new Set(['n', 'name', 'names', 'team', 'score', 'boon', 'bot', 'total']);
  every(strings, 'strings', (text, path) => {
    assert.ok(!banned.test(text), path + ': ' + text);
    for (const [, key] of text.matchAll(/\{(\w+)\}/g)) assert.ok(known.has(key), path + ' uses {' + key + '}');
  });
  assert.equal(fill('{a} and {b}', { a: 1 }), '1 and ');
});

function scene() {
  const frame = emptyFrame();
  frame.screen = 'play';
  Object.assign(frame.match, { n: 3, phase: 'fight', round: 2, score: [1, 0], mode: 'arena' });
  frame.units.slice(0, 6).forEach((u, i) => Object.assign(u, { on: true, form: 'fighter', name: 'P' + i, team: i % 2, ally: i % 2 === 0, cls: CLASS_IDS[i % 5], me: i === 0, hp: 1 }));
  frame.me = frame.units[0];
  return frame;
}

test('every event reads well', () => {
  const frame = scene();
  const sample = { by: 0, to: 1, owner: 2, help: 2, from: 3, amount: 30, ok: 1, on: 1, n: 2, winner: 0, team: 1, x: 0, z: 0, r: 5, ms: 1000, id: 1, angle: 1, yaw: 0, vx: 1, vz: 1, what: 'mage.big', mark: 'frozen' };
  let lines = 0;
  for (const ffa of [false, true]) for (const [name, fields] of Object.entries(EVENTS)) {
    const lists = Object.entries(fields).filter(([, type]) => type.values);
    const cases = lists.length ? lists.flatMap(([key, type]) => type.values.map((value) => ({ [key]: value }))) : [{}];
    frame.match.ffa = ffa;
    for (const change of cases) for (const people of [{}, { by: 1, to: 0 }, { by: null }, { by: 3, to: 5 }]) {
      const event = { name, ...sample, ...change, ...people };
      for (const line of [banner(event, frame), feed(event, frame), sign(event, frame)]) {
        if (!line) continue;
        lines++;
        const text = [line.text, line.sub, line.left?.name, line.right?.name].filter((x) => x !== undefined && x !== null).join(' ');
        assert.ok(text.trim(), name + ' has no words');
        assert.ok(!/[{}]|undefined|null|NaN/.test(text), name + ': ' + text);
        if (line.weight) assert.ok(line.ms >= 1000 && line.ms <= 4000 && line.weight <= 10, name);
      }
    }
  }
  assert.ok(lines > 100);
});

test('combos name both people, a hush names the one who did it', () => {
  const frame = scene();
  for (const mark of MARK_IDS.slice(1)) for (const u of frame.units.slice(0, 5)) {
    const line = banner({ name: 'pop', by: u.slot, to: 1, owner: 2, mark, how: 'friend', amount: 100 }, frame);
    assert.equal(line.text, COMBOS[mark][u.cls]);
    assert.deepEqual(line.people.map((p) => p.name), ['P2', u.name]);
  }
  assert.match(banner({ name: 'hush', by: 3, to: 0, ok: 1 }, frame).text, /HUSHED by P3/);
  assert.equal(banner({ name: 'hush', by: 3, to: 0, ok: 0 }, frame), null);
  const mine = banner({ name: 'pop', by: 0, to: 1, owner: 2, mark: 'venom', how: 'friend' }, frame), theirs = banner({ name: 'pop', by: 3, to: 2, owner: 5, mark: 'venom', how: 'friend' }, frame);
  assert.ok(mine.weight > theirs.weight, 'my own combo wins over somebody else\'s');
});

test('healing fades and last one standing are told once per round', () => {
  const frame = scene(), watch = createWatcher();
  frame.clock = 10;
  assert.equal(watch(frame), null);
  frame.units[2].form = 'chicken';
  assert.equal(watch(frame), null, 'one friend is still up');
  frame.units[4].form = 'chicken';
  assert.equal(watch(frame).text, TEXT.call.last);
  assert.equal(watch(frame), null);
  frame.clock = 31;
  assert.equal(watch(frame).text, TEXT.call.dampen);
  assert.equal(watch(frame), null);
  frame.match.round = 3;
  frame.clock = 1;
  assert.equal(watch(frame), null, 'a new round starts quiet even when friends are still down');
});

test('awards become sentences with numbers and both names of a pair', () => {
  const names = { a: 'Mia', b: 'Leo' };
  for (const row of AWARDS) {
    const line = awardLine({ id: row.id, player: 'a', with: row.pair ? 'b' : undefined, n: 1234.4 }, (id) => names[id]);
    assert.ok(!/[{}]/.test(line.line), row.id);
    if (row.text.includes('{n}')) assert.ok(line.line.includes('1,234'), line.line);
    assert.deepEqual(line.people, row.pair ? ['Mia', 'Leo'] : ['Mia']);
    assert.ok(line.icon in ICONS);
  }
  assert.equal(awardLine({ id: 'nonsense' }), null);
  assert.equal(nightLine({ score: [2, 3] }).text, 'Lion Watch leads the night 3-2');
  assert.equal(nightLine({ score: [2, 2] }).text, 'The night is tied 2-2');
  assert.equal(nightLine({ score: [0, 0] }), null);
  assert.equal(nightLine(undefined), null);
});

test('levels and hats', () => {
  assert.equal(levelOf(0).level, 0);
  assert.equal(levelOf(levelCost(0)).level, 1);
  assert.deepEqual(unlocked(0), ['none']);
  assert.ok(unlocked(levelCost(0)).includes('party'));
  let all = 0;
  for (let n = 0; n < 30; n++) all += levelCost(n);
  assert.equal(unlocked(all).length, HATS.length);
});

test('a match counts once and unlocks the first hat', () => {
  const first = addMatch(fresh(), { id: 'room/1', fame: 180, won: true, stats: { takedowns: 4, combos: 2 } });
  assert.equal(first.counted, true);
  assert.equal(first.profile.fame, 180);
  assert.deepEqual(first.hats, ['party']);
  assert.equal(first.profile.stats.wins, 1);
  assert.equal(first.profile.stats.takedowns, 4);
  const again = addMatch(first.profile, { id: 'room/1', fame: 180, won: true });
  assert.equal(again.counted, false);
  assert.equal(again.profile.fame, 180);
  assert.equal(addMatch(fresh(), { id: 'x', fame: 1e9 }).profile.fame, 900, 'capped');
  assert.equal(addMatch(fresh(), { id: 'x', fame: NaN }).profile.fame, 0);
});

test('broken profiles are repaired', () => {
  for (const bad of [null, 7, 'x', [], { fame: -5, hat: 'crown', cls: 'wizard', seen: 'no', set: { shake: 9, flashes: 'yes' }, stats: 3, hints: 4 }]) {
    const p = readProfile(bad);
    assert.equal(p.fame, 0);
    assert.equal(p.hat, 'none', 'a hat that was not earned is taken off');
    assert.equal(p.cls, null);
    assert.ok(p.set.shake <= 1 && p.set.flashes === false);
  }
  assert.deepEqual(readProfile(JSON.parse(JSON.stringify(fresh()))), fresh());
  const merged = mergeProfiles({ ...fresh(), fame: 500, seen: ['a'] }, { ...fresh(), fame: 800, seen: ['b'], hints: { mark: 2 } });
  assert.equal(merged.fame, 800);
  assert.deepEqual(merged.seen, ['b', 'a']);
  assert.equal(merged.hints.mark, 2);
});

/** The part of ONVO's storage that the profile uses, revisions included. */
function memory(start) {
  let doc = start === undefined ? null : { value: start, revision: 'r0' }, n = 0;
  return {
    writes: 0,
    get value() {
      return doc?.value;
    },
    async get() {
      return doc && structuredClone(doc);
    },
    async set(key, value, revision) {
      if ((doc?.revision ?? null) !== revision) throw Object.assign(Error('conflict'), { code: 'conflict' });
      this.writes++;
      doc = { value: structuredClone(value), revision: 'r' + ++n };
      return { revision: doc.revision };
    },
  };
}
const later = (ms) => new Promise((r) => setTimeout(r, ms));

test('the profile is saved, survives missing storage and two tabs', async () => {
  const storage = memory(), a = createProfile({ storage }, { delay: 5 });
  await a.ready;
  a.match({ id: 'm1', fame: 200, won: false });
  assert.equal(a.wear('party'), true);
  assert.equal(a.wear('crown'), false);
  a.set('shake', 0.4);
  await later(30);
  assert.equal(storage.value.fame, 200);
  assert.equal(storage.value.hat, 'party');
  assert.equal(storage.value.set.shake, 0.4);

  const b = createProfile({ storage }, { delay: 5 });
  await b.ready;
  assert.equal(b.data.fame, 200);
  a.match({ id: 'm2', fame: 100 });
  await later(30);
  b.match({ id: 'm3', fame: 50 });
  await later(40);
  assert.equal(storage.value.fame, 300, 'the higher Fame wins');
  assert.ok(storage.value.seen.includes('m2') && storage.value.seen.includes('m3'));

  const none = createProfile({}, { delay: 1 });
  await none.ready;
  assert.equal(none.match({ id: 'm', fame: 160 }).hats[0], 'party');
  const broken = createProfile({ storage: { get: () => Promise.reject(Error('offline')), set: () => assert.fail('must not write') } }, { delay: 1 });
  await broken.ready;
  broken.match({ id: 'm', fame: 160 });
  await later(15);
  assert.equal(broken.data.fame, 160);
});

test('what happens before the profile arrives is kept', async () => {
  const storage = memory({ ...fresh(), fame: 400, hints: { mark: 2 }, hat: 'party' }), slow = { get: async () => (await later(20), storage.get()), set: (...a) => storage.set(...a) };
  const p = createProfile({ storage: slow }, { delay: 2 });
  p.pick('mage');
  p.match({ id: 'early', fame: 30 });
  await p.ready;
  await later(20);
  assert.equal(p.data.cls, 'mage');
  assert.equal(p.data.fame, 400);
  assert.equal(p.data.hat, 'party');
  assert.equal(p.data.hints.mark, 2);
});

const quiet = { fighter: true, chicken: false, touch: true, controlled: false, ready: { mark: true, smash: true, big: true, dash: true, hush: true, break: true, flex: false }, hype: 10, near: false, marked: false, casting: false, burning: false, ring: false, inRing: false, still: 0, striking: false, safe: false };

test('hints: urgent first, each one stops after it was done twice', () => {
  const done = {}, taught = [], hints = createHints({ done, onDone: (id) => taught.push(id) });
  const run = (moment, seconds = 2) => {
    let id = null;
    for (let t = 0; t < seconds; t += 0.1) id = hints.update({ ...quiet, ...moment }, 0.1);
    return id;
  };
  assert.equal(run({}), null);
  assert.equal(run({ near: true }), 'mark');
  assert.equal(hints.update({ ...quiet, near: true, marked: true }, 0.2), 'smash', 'more urgent, so at once');
  assert.equal(hints.update({ ...quiet, near: true, marked: true, casting: true }, 0.016), 'hush');
  assert.equal(hints.update({ ...quiet, near: true, controlled: true, casting: true }, 0.1), 'break');
  assert.equal(run({ near: true, marked: true, casting: true, ready: { ...quiet.ready, hush: false } }), 'smash', 'no hint for a button that is not ready');
  for (let i = 0; i < ENOUGH; i++) hints.did('smash');
  hints.did('smash');
  assert.deepEqual(taught, ['smash', 'smash']);
  assert.equal(done.smash, 2);
  assert.notEqual(run({ near: true, marked: true }), 'smash');
  assert.equal(run({ fighter: false, chicken: true }), 'chicken');
  assert.equal(run({ hype: 100, near: true, marked: true }), 'ult');
  assert.equal(run({ burning: true, hype: 100 }), 'fire');
  assert.equal(run({ ring: true }), 'ring');
  hints.did('nonsense');
});

test('quick lines fit into a bubble', () => {
  assert.equal(LINES.length, 6);
  for (const line of LINES) assert.ok(line.text.length <= 10);
});

test('the package has its font and pictures', () => {
  for (const file of ['Rubik.woff2', 'icons.webp', 'portraits.webp', 'gate.webp', 'gate-frame.webp', 'portcullis.webp', 'panel.webp', 'wood.webp', 'map-tusk.webp', 'map-lion.webp']) assert.ok(readFileSync(new URL('../art/export/ui/' + file, import.meta.url)).length > 500, file);
});

test('thumb buttons fit, never overlap and are big enough in every promised size', async () => {
  const { touchLayout } = await import('../src/ui/layout.js');
  for (const [width, height, top, bottom] of [[390, 780, 64, 0], [780, 390, 56, 0], [320, 568, 64, 0], [844, 390, 56, 21], [430, 932, 100, 34], [820, 1180, 70, 0], [667, 375, 56, 0]]) {
    const plan = touchLayout({ width, height, insets: { top, bottom, left: 0, right: 0 } }), all = Object.entries(plan.buttons), size = width + 'x' + height;
    for (const [name, b] of all) {
      assert.ok(b.d >= 44, size + ' ' + name + ' is ' + b.d);
      assert.ok(b.x - b.d / 2 >= 0 && b.x + b.d / 2 <= width && b.y - b.d / 2 >= top && b.y + b.d / 2 <= height - bottom, size + ' ' + name + ' leaves the screen');
      assert.ok(Math.hypot(b.x - plan.stick.x, b.y - plan.stick.y) >= b.d / 2 + plan.stick.r + 4, size + ' ' + name + ' touches the stick');
      for (const [other, o] of all) if (other !== name) assert.ok(Math.hypot(b.x - o.x, b.y - o.y) >= (b.d + o.d) / 2 + 3, size + ' ' + name + ' and ' + other + ' are too close: ' + (Math.hypot(b.x - o.x, b.y - o.y) - (b.d + o.d) / 2).toFixed(1));
    }
    assert.ok(plan.bar.w >= 130, size + ' health bar ' + plan.bar.w);
  }
});

test('buttons tell what they can do now', async () => {
  const { buttonState } = await import('../src/ui/buttons.js');
  const { bits, emptyUnit } = await import('../src/protocol.js');
  for (const cls of CLASS_IDS) {
    const me = Object.assign(emptyUnit(0), { on: true, form: 'fighter', cls, hype: 40 }), foe = Object.assign(emptyUnit(1), { on: true, form: 'fighter', x: 2, z: 0 });
    assert.equal(buttonState('ult', me, foe).on, false);
    assert.equal(buttonState('ult', { ...me, hype: 100 }, foe).on, true);
    assert.equal(buttonState('hush', me, foe).glow, undefined);
    assert.equal(buttonState('hush', me, { ...foe, act: 'cast' }).glow, 'hush');
    assert.equal(buttonState('hush', me, { ...foe, act: 'cast', x: 30 }).glow, undefined);
    assert.equal(buttonState('smash', me, { ...foe, mark: 'frozen' }).glow, 'mark');
    const stunned = { ...me, status: bits(['stun']) };
    assert.equal(buttonState('dash', stunned, foe).free, true);
    assert.equal(buttonState('dash', { ...stunned, cd: { ...me.cd, break: 12 } }, foe).free, false);
    assert.equal(buttonState('smash', { ...me, form: 'chicken' }, foe).label, 'Peck');
    assert.equal(buttonState('big', { ...me, form: 'chicken' }, foe).on, false);
    assert.equal(buttonState('ult', { ...me, form: 'chicken', hype: 100 }, foe).on, false);
  }
});
