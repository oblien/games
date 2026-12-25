import { choose, previewOrigin } from '../../../test-target.mjs';
import { visit, game, picture, browse, describe, errors, probe, resume } from './browser.mjs';
import assert from 'node:assert/strict';
const origin = previewOrigin;
const url =
  (origin || 'http://127.0.0.1:' + Number(process.env.ONVO_DEV_WEB_PORT || 39805)) + '/games/nightfall/play';
const browser = await browse(),
  list = [];
let invite;
async function until(page, predicate, why, ms = 12000) {
  const stop = Date.now() + ms;
  do {
    const a = await probe(page),
      s = a.last;
    if (s && predicate(s, a)) return s;
    await page.waitForTimeout(100);
  } while (Date.now() < stop);
  throw Error(why);
}
async function board(i) {
  const p = await visit(browser, i === 0 ? url : invite, i === 1);
  list.push(p);
  p.setDefaultTimeout(15500);
  // Interrupt only this browser's own game socket, never send a fabricated frame.
  await p.evaluate(() => {
    const send = WebSocket.prototype.send;
    WebSocket.prototype.send = function (...args) {
      if (new URL(this.url).pathname.endsWith('/play/socket')) window.interrupt = () => this.close(3001);
      return send.apply(this, args);
    };
  });
  if (!i) {
    await game(p).locator('#join').click();
    await choose(p.locator('#access'), 'code');
  }
  await p.fill('#code', 'REEF');
  await p.click('#create');
  if (!i) {
    await p.waitForSelector('#roster');
    invite = new URL(await p.locator('#link').inputValue()).href;
    assert.match(new URL(invite).pathname, /^\/games\/nightfall\/rooms\/[a-f0-9]{20}$/);
    await resume(p);
  } else await until(p, (_s, a) => a.session?.connected && a.active, 'guest did not resume');
  return p;
}
const tap = (p, s) => (p === list[1] ? game(p).locator(s).tap() : game(p).locator(s).click());
try {
  const host = await board(0);
  const a = await until(host, (s) => s.count === 1, 'new room');
  assert.equal(a.players.length, 1);
  assert.equal(a.role, null);
  await picture(host, 'reef-lobby');
  for (let n = 1; n < 5; n++) await board(n);
  const team = list.slice();
  const every = (fn) => Promise.all(team.map(fn));
  await every((p) => until(p, (s) => s.phase === 'lobby' && s.count === 5, 'Five connected people'));
  await list[1].tap('#chat');
  await list[1].fill('#message', 'Meet in the reef lab');
  await list[1].tap('#compose button');
  await list[1].setViewportSize({ width: 844, height: 390 });
  await list[1].waitForTimeout(200);
  await list[1].setViewportSize({ width: 390, height: 844 });
  await host.click('#chat');
  await host.locator('#log').filter({ hasText: 'Meet in the reef lab' }).waitFor();
  await resume(host);
  await resume(list[1], true);
  await tap(host, '#start');
  const cards = await every((p) => until(p, (s) => s.phase === 'play' && !s.intro, 'missing role'));
  const k = cards.findIndex((s) => s.role === 'killer'),
    killer = team[k],
    allCrew = team.filter((p) => p !== killer);
  const ci = cards[k].me;
  for (const p of team) {
    assert.equal(await p.locator('#message').isDisabled(), true);
    assert.equal(await p.locator('#voice').isHidden(), true);
  }
  assert.equal(cards.filter((s) => s.role === 'killer').length, 1);
  assert.ok(
    cards.every(
      (s) =>
        s.players.length === 5 &&
        s.players.every((p) => !('role' in p) && !('id' in p) && !('bot' in p)) &&
        !s.final,
    ),
  );
  const person = allCrew[1],
    resumed = person.waitForResponse((r) => r.url().endsWith('/resume') && r.ok());
  await person.evaluate(() => window.interrupt());
  await resumed;
  const back = await until(
    person,
    (s, a) => a.disconnects > 0 && a.session.connected && s.token === cards[0].token,
    'socket failed',
  );
  assert.equal(back.me, cards[team.indexOf(person)].me);
  assert.equal(back.role, 'crew');
  console.log('Five real ONVO seats. Private 4:1 role deal, room chat, rotation and socket resume passed.');
  const late = await board(5);
  const audience = await until(late, (s) => s.me === -1, 'late joiner');
  assert.equal(audience.role, null);
  assert.equal(await late.locator('#message').isDisabled(), true);
  assert.ok(audience.players.every((p) => p.x == null));
  // Gather at a console. An actual crew player should die mid-task.
  await every((p) => tap(p, '#map'));
  await game(host).locator('.blueprint').waitFor();
  await host.waitForTimeout(420);
  await picture(host, 'reef-map');
  await every((p) => tap(p, '[data-station="2"]'));
  const rounds = await every((p) =>
    until(
      p,
      (s) => s.players.every((q) => q.x > 344 && q.x < 374 && q.y > 53 && q.y < 75 && !q.move),
      'rendezvous',
      17500,
    ),
  );
  const v = rounds[k].victim;
  assert.ok(v >= 0);
  const victim = team[cards.findIndex((s) => s.me === v)];
  const reporter = allCrew
    .filter((p) => p !== victim)
    .sort((a, b) => {
      const dist = (p) =>
        Math.hypot(
          rounds[k].players[team.indexOf(p)].x - rounds[k].players[v].x,
          rounds[k].players[team.indexOf(p)].y - rounds[k].players[v].y,
        );
      return dist(a) - dist(b);
    })[0];
  const reportId = cards[team.indexOf(reporter)].me;
  await tap(victim, '#work');
  const task = await until(victim, (s) => s.work?.i === 2, 'no reactor task');
  await game(victim).locator('.wires').waitFor();
  await picture(victim, 'reef-puzzle');
  await until(killer, (s) => s.kill === 0 && s.victim === v, 'no target');
  await picture(killer, 'reef-killer');
  await tap(killer, '#kill');
  const ghost = await until(victim, (s) => s.players[v].dead, 'victim not killed');
  assert.ok(!ghost.work && ghost.bodies.length === 1 && ghost.score === 0);
  await until(reporter, (s) => s.report === v, 'no corpse to report');
  await game(reporter).locator('#report').waitFor();
  await reporter.waitForTimeout(590);
  await picture(reporter, 'reef-body');
  await tap(victim, '#work');
  const retry = await until(
    victim,
    (s) => s.work?.i === 2 && s.work.id !== task.work.id,
    'ghost task not open',
  );
  for (let j = 0; j < 4; j++) {
    await tap(victim, '[data-tile="' + retry.work.layout[j] + '"]');
    await game(victim).locator('.chosen').waitFor();
    await tap(victim, '[data-tile="' + (4 + j) + '"]');
    await until(
      victim,
      (s) => (j === 3 ? s.score === 1 : s.work?.hits?.length === j + 1),
      'wire not connected',
    );
  }
  await until(reporter, (s) => s.score === 1 && s.report === v, 'task progress missing');
  await tap(reporter, '#report');
  await every((p) => until(p, (s) => s.vote?.by === reportId && s.vote.body === v, 'missing meeting'));
  await game(victim).locator('.votes').waitFor();
  assert.equal(await game(victim).locator('[data-vote]:enabled').count(), 0);
  console.log('Real kill stopped a task. Ghost completed wiring. Another player reported the body.');
  await game(reporter).locator('#discuss').waitFor();
  await reporter.waitForTimeout(280);
  await picture(reporter, 'reef-vote');
  await tap(reporter, '#discuss');
  await reporter.fill('#message', 'Discuss at Reactor');
  await reporter.click('#compose button');
  await killer.locator('#log').getByText('Discuss at Reactor').waitFor({ state: 'attached' });
  await tap(victim, '#discuss');
  await victim.fill('#message', 'Ghost message');
  await victim.click('#compose button');
  await victim.locator('#log').getByText('Ghost message').waitFor();
  assert.equal(await victim.locator('#log').getByText('Discuss at Reactor').count(), 0);
  assert.equal(await reporter.locator('#log').getByText('Ghost message').count(), 0);
  assert.equal(await late.locator('#log').textContent(), '');
  await resume(reporter, reporter === list[1]);
  await resume(victim, victim === list[1]);
  console.log('Meeting and ghost communication separated. Late joiner excluded.');
  const alive = team.filter((p) => p !== victim);
  for (const [j, p] of alive.entries()) {
    await tap(p, '[data-vote="' + ci + '"]');
    await tap(p, '#confirm:enabled');
    if (!j) {
      const privateVote = await until(alive[1], (s) => s.vote?.cast.length === 1, 'no vote');
      assert.equal(privateVote.vote.mine, null);
      assert.equal(privateVote.vote.ballots, undefined);
    }
  }
  await every(async (p) => {
    const s = await until(p, (s) => s.phase === 'result', 'no verdict');
    assert.ok(s.final.crew);
    assert.equal(s.final.killer, ci);
  });
  await game(host).locator('.result').waitFor();
  await picture(host, 'reef-result');
  await tap(host, '#replay');
  const next = await until(
    late,
    (s) => s.me >= 0 && s.phase === 'play',
    'late player could not join next round',
  );
  assert.equal(next.players.length, 6);
  assert.ok(next.role);
  await host.click('#people');
  await host.click('#endRoom');
  console.log('Private ballots, crew victory, sixth player admitted on rematch. No simulated players.');
  assert.deepEqual(errors, []);
} catch (e) {
  for (const p of list.slice(0, 2)) await describe(p).catch(() => {});
  throw e;
} finally {
  await browser.close();
}
