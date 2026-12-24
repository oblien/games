import { testOrigin } from '../../../test-target.mjs';
import { visit, game, picture, browse, describe, errors, probe, resume } from './browser.mjs';
import assert from 'node:assert/strict';
import { approachPoint } from '../src/layout.js';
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
async function walk(p, i) {
  await click(p, '#map');
  await click(p, '[data-station="' + i + '"]');
  await until(
    p,
    (s, q) => {
      const a = approachPoint(q.i, i);
      return !q.move && Math.hypot(q.x - a.x, q.y - a.y) < 0.12;
    },
    'walk to ' + i,
  );
}
async function one(p, i) {
  await walk(p, i);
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
  await click(crew, '#work');
  const work = await until(crew, (s) => s.work, 'auto route');
  await solve(crew, work.work);
  await until(killer, (s) => s.score === 1, 'credit');
  await one(killer, 2);
  assert.equal((await probe(killer)).last.score, 1);
  await click(crew, '#work');
  const run = await until(crew, (s) => s.work, 'second task');
  await solve(crew, run.work);
  await click(crew, '#work');
  const last = await until(crew, (s) => s.work, 'third task');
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
