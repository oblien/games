import { testOrigin } from '../../../test-target.mjs';
import { visit, game, picture, browse, describe, errors, probe, resume, stroll } from './browser.mjs';
import assert from 'node:assert/strict';
import { stations } from '../src/layout.js';
import { distance } from '../src/deck.js';
const browser = await browse(),
  url = testOrigin + '/game/nightfall';
let first, second;
const click = async (p, id) => (p === second ? game(p).locator(id).tap() : game(p).locator(id).click());
async function until(p, ok, label, ms = 16000) {
  const stop = Date.now() + ms;
  do {
    const s = (await probe(p)).last;
    if (s && ok(s, s.players[s.me])) return s;
    await p.waitForTimeout(70);
  } while (Date.now() < stop);
  throw Error('Timed out on ' + label);
}
async function solve(p, w) {
  const press = async (v) => click(p, '[data-tile="' + v + '"]');
  const a = w.layout;
  let actions;
  switch (w.i) {
    case 0:
    case 1:
      actions = a;
      break;
    case 2:
      actions = a.map((v, j) => [v, 4 + j]);
      break;
    case 3:
      actions = a.flatMap((v, j) => Array(4 - v).fill(j));
      break;
    case 4:
      actions = a.map((_, j) => a.indexOf(j));
      break;
    case 5:
      actions = [0, 1, 0, 1, 0, 1, 0, 1];
      break;
    case 6:
      actions = a;
      break;
  }
  for (let j = 0; j < actions.length; j++) {
    const v = actions[j];
    if (Array.isArray(v)) {
      await press(v[0]);
      await game(p).locator('.chosen').waitFor();
      await press(v[1]);
    } else await press(v);
    await until(
      p,
      (s) => (j === actions.length - 1 ? !s.work : s.work?.step === j + 1),
      'task ' + w.i + ' step ' + j,
      4400,
    );
  }
  await game(p).locator('.puzzle').waitFor({ state: 'hidden' });
  console.log('Finished task', w.i, p === second ? 'phone' : 'desktop');
}
async function one(p, i) {
  await stroll(p, i);
  await click(p, '#work');
  const s = await until(p, (s) => s.work?.i === i, 'use ' + i);
  await game(p).locator('.puzzle').waitFor();
  await p.waitForTimeout(210);
  if (i === 2 && p === second) {
    await p.setViewportSize({ width: 844, height: 390 });
    await p.waitForTimeout(310);
  }
  await picture(p, 'task-' + i);
  await solve(p, s.work);
  if (i === 2 && p === second) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.waitForTimeout(310);
  }
}
try {
  first = await visit(browser, url);
  await click(first, '#join');
  await first.click('#create');
  await first.waitForSelector('#roster');
  const invite = await first.locator('#link').inputValue();
  await resume(first);
  second = await visit(browser, invite, true);
  await second.tap('#create');
  await until(second, (s) => s.phase === 'lobby' && s.count === 2, 'second joined');
  await Promise.all(
    [
      [first, [0, 3, 4, 5]],
      [second, [1, 2, 6]],
    ].map(async ([p, ids]) => {
      for (const n of ids) await one(p, n);
    }),
  );
  const check = (await probe(first)).last;
  assert.equal(check.score, 0);
  await click(first, '#start');
  const s = await until(first, (s) => s.phase === 'play' && !s.intro, 'hunt');
  const killer = s.role === 'killer' ? first : second,
    crew = killer === first ? second : first;
  await until(crew, (s) => s.phase === 'play' && !s.intro, 'crew role');
  // Away from a machine there is no button, E does nothing, and the map moves nobody.
  const mine = async () => {
    const { last } = await probe(crew);
    return last.players[last.me];
  };
  const start = await mine();
  assert.equal(await game(crew).locator('#work').isVisible(), false);
  await crew.keyboard.press('KeyE');
  for (const k of ['Digit1', 'Digit3', 'Digit7']) await crew.keyboard.press(k);
  await click(crew, '#objective');
  await game(crew).locator('.blueprint').waitFor();
  assert.equal(await game(crew).locator('.blueprint button').count(), 0);
  await game(crew).locator('.spot').nth(2).click({ force: true });
  await crew.waitForTimeout(700);
  await click(crew, '#close');
  assert.ok(distance(await mine(), start) < 0.2);
  const next = async (label) => {
    const { done } = (await probe(crew)).last,
      me = await mine();
    const open = stations.slice(0, 7).filter((q) => !done.includes(q.id));
    await stroll(crew, open.sort((a, b) => distance(me, a) - distance(me, b))[0].id);
    await click(crew, '#work');
    return until(crew, (s) => s.work, label);
  };
  const work = await next('first task');
  await solve(crew, work.work);
  await until(killer, (s) => s.score === 1, 'credit');
  await one(killer, 2);
  assert.equal((await probe(killer)).last.score, 1);
  const run = await next('second task');
  await solve(crew, run.work);
  const last = await next('third task');
  await solve(crew, last.work);
  const f = await until(killer, (s) => s.phase === 'result', 'task victory');
  assert.ok(f.final.crew);
  await first.click('#people');
  await first.click('#endRoom');
  assert.deepEqual(errors, []);
  console.log(
    'Seven distinct consoles, landscape and portrait, real two-player hunt, fake task and crew win passed.',
  );
} catch (e) {
  for (const p of [first, second]) if (p) await describe(p).catch(() => {});
  throw e;
} finally {
  await browser.close();
}
