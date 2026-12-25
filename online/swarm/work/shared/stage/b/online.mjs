// Host and guest side by side in one page, each with its own stage and net.
import { page, check, finish } from './run.mjs';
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
  if (!box) throw Error('no button ' + re + ' in ' + root);
  if (box.covered) throw Error('button ' + re + ' is covered by ' + box.by);
  await p.mouse.click(box.x, box.y);
};
const txt = (p, sel) => p.evaluate((s) => [...document.querySelectorAll(s)].filter((n) => !n.closest('[inert]')).map((n) => n.innerText.replace(/\s+/g, ' ').trim()), sel);
const problems = await page(async (p) => {
  await p.evaluate(async () => {
    document.getElementById('root').remove();
    for (const id of ['h', 'g']) {
      const d = document.createElement('div');
      d.id = id;
      d.style.cssText = 'position:fixed;top:0;bottom:0;width:50%;' + (id === 'h' ? 'left:0' : 'right:0');
      document.body.append(d);
    }
    window.room = lib.fakeRoom({ seats: 2, names: ['Hanna', 'Gus <b>x</b>'], latency: 30 });
    window.go = async (ms) => { for (let i = 0; i < ms; i += 50) await room.advance(50); };
    const o = { lobbyDef: { uniquePicks: true, maxPlayers: 4, bots: { allowed: true }, teams: (opts) => (opts.mode === 'b' ? [{ name: 'Red', color: '#e33' }, { name: 'Blue', color: '#36f' }] : null) } };
    window.h = play(room, room.games[0], document.getElementById('h'), { ...o, skin: 'comic' });
    window.g = play(room, room.games[1], document.getElementById('g'), { ...o, skin: 'neon' });
    window.titles = 0;
    new MutationObserver(() => { if (document.querySelector('.st-title')) titles++; }).observe(document.body, { subtree: true, childList: true });
  });
  check('the guest first sees that it joins', (await p.evaluate(() => g.returned)) === 'joining' && /^joining/i.test((await txt(p, '#g .st-link'))[0] || ''), await p.evaluate(() => [g.returned, g.net.phase, g.net.online, room.games[1].snapshot.connection, g.stage.screen, document.querySelector('#g .st-top').innerHTML.slice(0, 200)]));
  await p.evaluate(() => go(1200));
  await p.waitForTimeout(400);
  check('both in the lobby', (await p.evaluate(() => h.returned + g.returned)) === 'lobbylobby');
  check('the joining overlay is gone', (await txt(p, '#g .st-link')).length === 0);
  check('names are plain text', (await p.evaluate(() => document.querySelector('#h .st-person:nth-child(2) .st-name').innerHTML)) === 'Gus &lt;b&gt;x&lt;/b&gt;');
  check('only the host has Start', (await txt(p, '#h .st-go'))[0]?.toLowerCase().includes('start') && (await txt(p, '#g .st-go'))[0]?.toLowerCase().includes('ready'));
  const picks = await p.evaluate(() => Object.values(h.net.shared.lobby.seats).map((s) => s.pick));
  check('unique picks differ', picks[0] !== picks[1], picks);
  check('a taken character is blocked for the guest', await p.evaluate(() => document.querySelectorAll('#g .st-thumb:disabled').length === 1));
  // A refusal reaches the player as text
  await p.evaluate(async () => { const pick = h.net.shared.lobby.seats[h.net.me.id].pick; g.stage.flow({ net: g.net, def: { ...g.lobby.def, uniquePicks: false } }); window.takenPick = pick; });
  await p.evaluate(async () => { const name = { fox: 'Finn', bear: 'Bruno', owl: 'Olga' }[takenPick]; [...document.querySelectorAll('#g .st-thumb')].find((b) => b.innerText.match(new RegExp(name, 'i'))).click(); await go(500); });
  check('a refused action is explained', /already taken/i.test((await txt(p, '#g .st-toast')).join()), await txt(p, '#g .st-toast'));
  await p.waitForTimeout(2700);
  await p.evaluate(() => g.ui());
  // Guest cannot change rules
  await p.evaluate(() => document.querySelector('#g .st-rules .st-choice').click());
  check('guests get told who sets the rules', /only the host/i.test((await txt(p, '#g .st-toast')).join()));
  // Teams by option
  await clickName(p, '#h', /Beta/);
  await p.evaluate(() => go(500));
  check('teams appear on both sides', (await p.evaluate(() => document.querySelectorAll('#h .st-team').length + '/' + document.querySelectorAll('#g .st-team').length)) === '2/2');
  const teamBefore = await p.evaluate(() => h.net.shared.lobby.seats[g.net.me.id].team);
  await clickName(p, '#g', /^join$/);
  await p.evaluate(() => go(500));
  check('the guest changes team', (await p.evaluate(() => h.net.shared.lobby.seats[g.net.me.id].team)) !== teamBefore);
  // Focus and scroll survive a storm of updates
  const kept = await p.evaluate(async () => {
    const b = document.querySelector('#h .st-rules .st-choice:nth-child(2)');
    b.focus();
    const sc = document.querySelector('#h .st-lobby-b');
    sc.scrollTop = 60;
    const top = sc.scrollTop;
    const nodes = [...document.querySelectorAll('#h .st-person')];
    for (let i = 0; i < 12; i++) { g.net.act('ready', { ready: i % 2 === 0 }); await go(150); }
    return { focus: document.activeElement === b && b.isConnected, top, now: sc.scrollTop, nodes: nodes.every((n) => n.isConnected) };
  });
  check('focus, scroll and nodes survive 12 updates', kept.focus && kept.top === kept.now && kept.top > 0 && kept.nodes, kept);
  // Bots
  await clickName(p, '#h', /add bot/);
  await p.evaluate(() => go(500));
  check('a bot joins', (await p.evaluate(() => g.net.players.filter((x) => x.isBot).length)) === 1);
  await clickName(p, '#h', /remove bot/);
  await p.evaluate(() => go(500));
  check('and leaves', (await p.evaluate(() => g.net.players.filter((x) => x.isBot).length)) === 0);
  // Start and cancel
  await p.evaluate(() => { g.net.act('ready', { ready: true }); return go(400); });
  await clickName(p, '#h', /start/);
  await p.evaluate(() => go(500));
  await p.waitForTimeout(350);
  check('both count down', (await p.evaluate(() => h.returned + g.returned)) === 'countdowncountdown' && (await p.evaluate(() => document.querySelectorAll('#h .st-big').length + document.querySelectorAll('#g .st-big').length)) === 2, await p.evaluate(() => [h.returned, g.returned, document.querySelectorAll('.st-big').length]));
  await clickName(p, '#h', /cancel/);
  await p.evaluate(() => go(500));
  await p.waitForTimeout(300);
  check('cancel stops it on both sides', (await p.evaluate(() => h.returned + g.returned + document.querySelectorAll('.st-big').length)) === 'lobbylobby0', await p.evaluate(() => h.returned + g.returned + document.querySelectorAll('.st-big').length));
  await clickName(p, '#h', /start/);
  await p.evaluate(() => go(3600));
  check('both play', (await p.evaluate(() => h.returned + g.returned)) === 'playplay');
  // Host goes away
  await p.evaluate(async () => { room.drop(h.net.me ? 0 : 0); await go(600); });
  await p.waitForTimeout(400);
  const away = await txt(p, '#g .st-link');
  check('host away: overlay with a countdown on the guest', /stepped away/i.test(away[0] || ''), { away, host: await txt(p, '#h .st-link') });
  await p.evaluate(async () => { room.back(0); await go(900); });
  await p.waitForTimeout(400);
  check('the host returns: overlays go, both play on', (await txt(p, '.st-link')).length === 0 && (await p.evaluate(() => h.returned + g.returned)).match(/^(play|results){2}$/), { link: await txt(p, '.st-link'), r: await p.evaluate(() => h.returned + g.returned) });
  await p.evaluate(() => go(5000));
  await p.waitForTimeout(300);
  check('both see the results', (await p.evaluate(() => h.returned + g.returned)) === 'resultsresults');
  check('only the host can go back to the lobby', (await txt(p, '#h .st-results-f .st-ghost')).length === 1 && (await txt(p, '#g .st-results-f .st-ghost')).length === 0);
  await clickName(p, '#g', /rematch/);
  await p.evaluate(() => go(500));
  check('votes are counted on both sides', /1 of 2/i.test((await txt(p, '#h .st-results-f')).join()) && /you are in/i.test((await txt(p, '#g .st-results-f')).join()), await txt(p, '.st-results-f'));
  // Host change in the results screen
  await p.evaluate(async () => { room.transfer(1); await go(1500); });
  await p.waitForTimeout(300);
  check('after a host change the new host gets the controls', (await txt(p, '#g .st-results-f .st-ghost')).length === 1 && (await txt(p, '#h .st-results-f .st-ghost')).length === 0, await txt(p, '.st-results-f'));
  // Late join
  await p.evaluate(async () => {
    const d = document.createElement('div');
    d.id = 'l';
    d.style.cssText = 'position:fixed;left:0;bottom:0;width:390px;height:700px;z-index:50';
    document.body.append(d);
    const game = await room.join('Lena');
    window.l = play(room, game, d, { skin: 'soft', lobbyDef: { uniquePicks: true, maxPlayers: 4, teams: (opts) => (opts.mode === 'b' ? [{ name: 'Red', color: '#e33' }, { name: 'Blue', color: '#36f' }] : null) } });
    await go(1500);
  });
  check('a late guest lands in the running screen', (await p.evaluate(() => l.returned)) === 'results', await p.evaluate(() => l.returned));
  // The room ends
  await p.evaluate(async () => { room.close('host_timeout'); await go(800); });
  await p.waitForTimeout(400);
  check('when the room closes everybody is back on the title', (await p.evaluate(() => [h, g, l].map((x) => x.returned + ':' + x.stage.screen).join())) === 'title:title,title:title,title:title', await p.evaluate(() => [h, g, l].map((x) => x.returned + ':' + x.stage.screen).join()));
  check('no overlay is left on the title', (await txt(p, '.st-link')).length === 0, await txt(p, '.st-link'));
  check('no errors in the handlers', (await p.evaluate(() => room.errors.length)) === 0, await p.evaluate(() => room.errors.map((e) => String(e.error)).slice(0, 4)));
}, { label: 'stage-flow-online', width: 1600, height: 900 });
finish(problems);
