// Words: every sentence complete, grammar of furniture, feed, reveal, prompts of at most six words.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AWARDS, KINDS, OPTIONS, SAY, kindName } from '../../src/core/tables.js';
import { MOVER } from '../../src/core/space.js';
import { TEXT, aProp, fill, props, thatProp } from '../../src/strings.js';
import { awardLine, choicesFor, revealLines } from '../../src/ui/cards.js';
import { LIFETIME, TIPS, createCoach, createTracker, tipText } from '../../src/ui/coach.js';
import { visibleOptions } from '../../src/ui/menus.js';
import { backfireLine, createNews } from '../../src/ui/news.js';

const walk = (o, path, fn) => (typeof o === 'string' ? fn(o, path) : Object.entries(o).forEach(([k, v]) => walk(v, path + '.' + k, fn)));
test('no empty sentence, no dash, no placeholder left behind by the feed', () => {
  walk(TEXT, 'TEXT', (s, path) => {
    if (path !== 'TEXT.roles.watch.goal') assert.ok(s.trim(), path + ' is empty');
    assert.ok(!/[\u2013\u2014]|undefined|TODO/.test(s), path + ': ' + s);
  });
  for (const world of ['market', 'village']) for (const k of KINDS) for (let n = 0; n < TEXT.feed.backfire.length; n++) {
    const line = backfireLine('Bo', k.index, world, n);
    assert.ok(!/[{}]|undefined/.test(line) && line.includes(kindName(k.index, world).slice(0, 3)), line);
  }
});
test('furniture grammar', () => {
  assert.deepEqual([aProp('stool'), aProp('apple crate'), aProp('rain boots'), aProp('iron teapot')], ['a stool', 'an apple crate', 'some rain boots', 'an iron teapot']);
  assert.deepEqual([props('stool'), props('bench'), props('bread loaf'), props('sheep'), props('rain boots'), props('cherry')], ['stools', 'benches', 'bread loaves', 'sheep', 'rain boots', 'cherries']);
  assert.deepEqual([thatProp('lamp'), thatProp('rain boots')], ['That lamp', 'Those rain boots']);
});
test('the feed: catches always, jokes now and then, nothing about cats that were only hit', () => {
  const seats = [{ seat: 0, name: 'You' }, { seat: 1, name: 'Bo' }, { seat: 2, name: 'Bartholomew the Third' }], f = (clock) => ({ clock, movers: [{ id: 4, kind: 2 }], seats, me: { seat: 0 }, match: { world: 'market' }, round: { props: [{ kind: 3 }] } }), news = createNews();
  assert.match(news.line({ type: 'caught', s: 2, by: 1, kind: 3 }, f(1)).text, /^Bo soaked Bartholomew t… \(/);
  assert.ok(news.line({ type: 'shot', s: 1, target: 0, back: 1 }, f(2)));
  assert.equal(news.line({ type: 'shot', s: 1, target: 0, back: 1 }, f(3)), null);
  assert.ok(news.line({ type: 'shot', s: 1, target: 0, back: 1 }, f(9)));
  assert.equal(news.line({ type: 'shot', s: 1, target: MOVER + 4, back: 0 }, f(20)), null);
  assert.equal(news.line({ type: 'shot', s: 0, target: 0, back: 1, sure: 0 }, f(30)), null);
  assert.ok(news.line({ type: 'verdict', target: 0, back: 1 }, f(30)).text.length > 5);
  assert.equal(news.line({ type: 'you.near' }, f(40)), null);
});
test('reveal captions tell the best story', () => {
  const seats = [{ seat: 0, name: 'You' }, { seat: 1, name: 'Maya' }, { seat: 2, name: 'Bo' }], stop = { seat: 1, kind: 3, walked: 6, looked: 0, by: 2 };
  const prop = kindName(3, 'market');
  assert.deepEqual(revealLines(stop, seats, 0, 'market'), { name: 'Maya', line: 'Maya was this ' + prop + '.', story: 'Bo walked past 6 times.' });
  assert.equal(revealLines({ ...stop, looked: 4.2 }, seats, 0, 'market').story, 'Bo looked right at it for 4 seconds.');
  assert.equal(revealLines({ ...stop, by: 0 }, seats, 0, 'market').story, 'You walked past 6 times.');
  assert.equal(revealLines({ ...stop, seat: 0, walked: 0, by: -1 }, seats, 0, 'market').line, 'You were this ' + prop + '.');
});
test('awards, options and choices: nothing that is not ready, no selector with one value', () => {
  for (const a of AWARDS) assert.ok(!/[{}]/.test(awardLine(a, 75)), a.id);
  assert.equal(awardLine(AWARDS.find((a) => a.id === 'statue'), 75), 'Did not blink for 1:15.');
  for (const o of visibleOptions(['market', 'village'])) assert.ok(o.values.length > 1, o.key);
  assert.ok(!visibleOptions(['market']).some((o) => o.key === 'world'));
  assert.ok(!visibleOptions(['market', 'village']).some((o) => o.key === 'mode') || OPTIONS.find((o) => o.key === 'mode').values.length > 1);
  for (const role of ['hider', 'patrol', 'ghost']) for (const [, list] of choicesFor(role)) assert.ok(list.length > 1 && list.every((r) => r.ready !== false));
  assert.ok(SAY.patrol.length === 6 && SAY.hider.length === 6);
});

const ctx = (o = {}) => ({ time: 5, walked: 5, became: 1, locks: 1, flew: 1, shots: 2, taunts: 1, stomps: 1, haunts: 1, turned: 1, sincePoof: 9, sinceLock: 9, hitAgo: 99, backfireAgo: 99, role: 'hider', phase: 'hunt', kind: 3, locked: false, target: null, speed: 0, paws: 3, danger: 0, watched: 0, last: false, has: () => true, ready: () => true, ...o });
test('prompts have at most six words, on touch and on keys', () => {
  for (const t of TIPS) for (const touch of [true, false]) {
    const text = tipText(t.id, touch), words = text.replace(/W A S D/, 'WASD').split(/\s+/).length;
    assert.ok(words <= 6, t.id + ' has ' + words + ' words: ' + text);
  }
  assert.deepEqual(Object.keys(TEXT.tips).sort(), TIPS.map((t) => t.id).sort());
});
test('each prompt at most twice in a lifetime, never again once learned, one at a time', () => {
  const seen = {}, coach = createCoach({ seen });
  const watch = (c, seconds) => {
    const shown = [];
    for (let i = 0; i < seconds * 10; i++) {
      const t = coach.ask(ctx(c), 0.1);
      if (t && shown.at(-1) !== t.id) shown.push(t.id);
    }
    return shown;
  };
  const fresh = { walked: 0, became: 0, kind: -1, locks: 0, flew: 0 };
  assert.deepEqual(watch(fresh, 40), ['move', 'become']);
  assert.deepEqual([seen.move, seen.become], [1, 1]);
  coach.round();
  assert.deepEqual(watch(fresh, 40), ['move', 'become']);
  coach.round();
  assert.deepEqual(watch(fresh, 40), []);
  assert.equal(seen.move, LIFETIME);
  const other = {}, quick = createCoach({ seen: other });
  for (let i = 0; i < 25; i++) quick.ask(ctx({ walked: 0 }), 0.1);
  for (let i = 0; i < 25; i++) quick.ask(ctx({ walked: 9 }), 0.1);
  assert.equal(other.move, LIFETIME);
});
test('the tracker counts what a player really did', () => {
  const t = createTracker(), frame = (me, more = {}) => ({ dt: 0.1, me: { role: 'hider', kind: -1, locked: false, x: 0, z: 0, seat: 0, gliding: false, target: null, fit: null, tools: {}, ...me }, match: { phase: 'hunt', tail: null }, events: [], ...more });
  t.step(frame({}), null);
  t.step(frame({ x: 0.5 }), null);
  let c = t.step(frame({ x: 1, kind: 3 }), { turn: 0.4, taunt: -1 });
  assert.ok(c.walked > 0.9 && c.became === 1 && c.turned > 0.3);
  c = t.step(frame({ x: 1, kind: 3, locked: true }), null);
  assert.equal(c.locks, 1);
  assert.equal(t.step(frame({ role: 'ghost' }), null).became, 0);
});
void fill;
