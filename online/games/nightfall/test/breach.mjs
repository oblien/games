import { choose, testOrigin } from '../../../test-target.mjs';
import assert from 'node:assert/strict';
import { browse, visit, probe, picture, resume, game, errors, stroll } from './browser.mjs';
const web = testOrigin;
const browser = await browse();
const wait = async (p, fn, ms = 20000) => {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    const s = (await probe(p)).last;
    if (s && fn(s)) return s;
    await p.waitForTimeout(100);
  }
  throw Error('Timed out waiting for ' + fn.toString());
};
try {
  const host = await visit(browser, web + '/game/nightfall');
  await game(host).locator('#join').click();
  await choose(host.locator('#access'), 'code');
  await host.fill('#code', 'LAB1');
  await host.click('#create');
  await host.locator('#roster').waitFor();
  const phone = await visit(browser, await host.locator('#link').inputValue(), true);
  await phone.fill('#code', 'LAB1');
  await phone.tap('#create');
  await resume(host);
  const press = async (p, id) => (p === phone ? game(p).locator(id).tap() : game(p).locator(id).click());
  await wait(host, (s) => s.count === 2);
  await press(phone, '#objective');
  assert.equal(await game(phone).locator('[data-rule]:enabled').count(), 0);
  await press(phone, '#donePlan');
  await press(host, '#objective');
  await press(host, '[data-rule="minutes"][data-choice="6"]');
  await wait(phone, (s) => s.options.minutes === 6);
  await host.waitForTimeout(280);
  await picture(host, 'undertow-plan');
  await press(host, '#donePlan');
  await press(host, '#start');
  const s = await wait(host, (s) => s.phase === 'play' && !s.intro);
  assert.ok(s.left > 350);
  const [killer, crew] = s.role === 'killer' ? [host, phone] : [phone, host];
  await press(crew, '#sonar');
  const scan = await wait(crew, (s) => s.scan);
  assert.equal(scan.scan[7], 1);
  assert.equal((await probe(killer)).last.scan, null);
  await press(crew, '#map');
  await crew.waitForTimeout(250);
  await picture(crew, 'undertow-sonar');
  await press(crew, '#close');
  await wait(killer, (s) => s.breach === 0);
  await press(killer, '#breach');
  await wait(crew, (s) => s.leak?.sites.includes(3));
  await crew.waitForTimeout(310);
  await picture(crew, 'undertow-flood');
  assert.equal(await game(crew).locator('#work').isVisible(), false);
  await stroll(crew, 3);
  await press(crew, '#work');
  await wait(crew, (s) => s.sealing);
  await wait(killer, (s) => !s.leak);
  const traces = await Promise.all([crew, killer].map(probe));
  assert.ok(traces.every((t) => t.compact > 1 && t.rejected.length === 0));
  console.log(
    'Host rules, private sonar, flood, walk to the valve and repair passed.',
    traces.map((t) => ({ frames: t.frames, motion: t.compact, bytes: t.bytes })),
  );
  await host.click('#people');
  await host.click('#endRoom');
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
