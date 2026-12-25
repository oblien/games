// stage.flow with the real net.js and lobby.js in the fake room, driven by real clicks.
import { page, check, finish } from './run.mjs';
const text = (p, sel) => p.evaluate((s) => [...document.querySelectorAll(s)].map((n) => n.innerText.replace(/\s+/g, ' ').trim()), sel);
const clickName = async (p, root, re) => {
  const box = await p.evaluate(([root, src]) => {
    const re = new RegExp(src, 'i');
    const b = [...document.querySelectorAll(root + ' button')].find((x) => !x.closest('[inert]') && re.test(x.getAttribute('aria-label') || x.innerText));
    if (!b) return null;
    b.scrollIntoView({ block: 'nearest' });
    const r = b.getBoundingClientRect();
    const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    return { x: r.x + r.width / 2, y: r.y + r.height / 2, covered: !(b === hit || b.contains(hit)), by: hit?.className };
  }, [root, re.source]);
  if (!box) throw Error('no button ' + re);
  if (box.covered) throw Error('button ' + re + ' is covered by ' + box.by);
  await p.mouse.click(box.x, box.y);
};
const problems = await page(async (p) => {
  /* ---- solo */
  await p.evaluate(async () => {
    window.room = lib.fakeRoom({ seats: 1, solo: true });
    window.go = async (ms) => { for (let i = 0; i < ms; i += 50) await room.advance(50); };
    window.a = play(room, room.games[0], document.getElementById('root'));
    await go(300);
    window.trusted = [];
    const g = room.games[0], old = g.openRoom;
    g.openRoom = () => { trusted.push({ active: navigator.userActivation.isActive, inside: window.event?.type }); old(); };
  });
  check('solo starts on the title', (await p.evaluate(() => a.returned + '/' + a.stage.screen)) === 'title/title');
  await clickName(p, '#root', /play with friends/);
  const t = await p.evaluate(() => trusted);
  check('Play with friends calls openRoom inside the click', t.length === 1 && t[0].active && t[0].inside === 'click', t);
  await clickName(p, '#root', /practice with bots/);
  check('practice opens the lobby at once', (await p.evaluate(() => a.stage.screen)) === 'lobby');
  check('the game is told about the change', (await p.evaluate(() => JSON.stringify(a.screens))) === '[[null,"title"],["title","lobby"]]', await p.evaluate(() => a.screens));
  await clickName(p, '#root', /Bruno/);
  await p.evaluate(() => go(400));
  check('a pick arrives in the simulation', (await p.evaluate(() => Object.values(a.net.shared.lobby.seats)[0].pick)) === 'bear');
  check('the roster shows it', (await text(p, '.st-person small'))[0] === 'You · Bruno', await text(p, '.st-person small'));
  await clickName(p, '#root', /Beta/);
  await p.evaluate(() => go(400));
  check('an option arrives', (await p.evaluate(() => a.net.shared.lobby.opts.mode)) === 'b');
  await clickName(p, '#root', /Turbo/);
  await p.evaluate(() => go(400));
  check('a toggle arrives', (await p.evaluate(() => a.net.shared.lobby.opts.turbo)) === true);
  await clickName(p, '#root', /^back$/);
  check('back returns to the title', (await p.evaluate(() => a.stage.screen + a.screens.at(-1))) === 'titlelobby,title', await p.evaluate(() => a.screens.at(-1)));
  await clickName(p, '#root', /practice with bots/);
  await clickName(p, '#root', /start game/);
  await p.evaluate(() => go(200));
  await p.waitForTimeout(300);
  const seen = [await p.evaluate(() => a.returned)];
  const numbers = [];
  for (let i = 0; i < 16; i++) {
    await p.evaluate(() => go(250));
    await p.waitForTimeout(230);
    const n = await p.evaluate(() => [...document.querySelectorAll('.st-big')].map((x) => x.getAttribute('aria-label')).join('|'));
    if (n && numbers.at(-1) !== n) numbers.push(n);
    const r = await p.evaluate(() => a.returned);
    if (seen.at(-1) !== r) seen.push(r);
  }
  check('countdown, then play', seen.join() === 'countdown,play', seen);
  check('numbers run by themselves and end with GO!', numbers.join() === '3,2,1,GO!', numbers);
  check('menus are gone while playing', (await p.evaluate(() => a.stage.screen + '|' + document.querySelectorAll('.st-screen:not([data-out] *)').length)).startsWith('null'));
  check('no button keeps the focus while playing', await p.evaluate(() => document.activeElement === document.body));
  // Hold the scoreboard while shared state changes
  await p.evaluate(async () => { a.stage.scoreboard({ rows: [{ id: 1, name: 'x', score: 1 }] }); a.ui(); a.ui(); });
  check('a held scoreboard survives flow()', await p.evaluate(() => !!document.querySelector('.st-board')));
  await p.evaluate(() => { a.stage.scoreboard(null); });
  await p.evaluate(() => go(4200));
  check('results', (await p.evaluate(() => a.returned)) === 'results');
  await p.waitForTimeout(500);
  const foot = await text(p, '.st-results-f');
  check('the timer says what follows', /Lobby in \d+/.test(foot[0]), foot);
  check('results names resolve from ids', (await text(p, '.st-results-table .st-name, .st-results-table bdi'))[0] === 'Guest 1', await text(p, '.st-results-table bdi'));
  await clickName(p, '#root', /play again|rematch/);
  await p.evaluate(() => go(300));
  check('alone, one vote restarts', (await p.evaluate(() => a.returned)) === 'countdown');
  await p.evaluate(() => go(8200));
  check('second round ends', (await p.evaluate(() => a.returned + a.net.shared.lobby.round)) === 'results2', await p.evaluate(() => a.returned + a.net.shared.lobby.round));
  await clickName(p, '#root', /back to lobby/);
  await p.evaluate(() => go(300));
  check('back to lobby', (await p.evaluate(() => a.returned)) === 'lobby');
  check('confetti ends with the results', await (async () => { await p.waitForTimeout(700); return p.evaluate(() => !document.querySelector('.st-confetti')); })());
  await p.evaluate(() => { a.net.dispose(); a.stage.dispose(); });

  /* ---- solo without a lobby */
  await p.evaluate(async () => {
    window.room = lib.fakeRoom({ seats: 1, solo: true });
    window.a = play(room, room.games[0], document.getElementById('root'), { flow: { soloLobby: false } });
    await go(200);
  });
  await clickName(p, '#root', /practice with bots/);
  const quick = [];
  for (let i = 0; i < 40; i++) {
    const r = await p.evaluate(async () => { const r = a.screens.at(-1)[1] + ':' + a.stage.screen; await go(100); return r; });
    if (quick.at(-1) !== r) quick.push(r);
    await p.waitForTimeout(30);
  }
  check('soloLobby: false never shows the lobby', quick.join() === 'countdown:null,play:null', quick);
  await p.evaluate(() => go(5000));
  check('then results', (await p.evaluate(() => a.returned)) === 'results');
  await p.evaluate(async () => { a.net.act('toLobby'); await go(300); });
  check('and back to the title', (await p.evaluate(() => a.returned)) === 'title', await p.evaluate(() => a.screens));
  await p.evaluate(() => { a.net.dispose(); a.stage.dispose(); });
}, { label: 'stage-flow-solo' });
finish(problems);
