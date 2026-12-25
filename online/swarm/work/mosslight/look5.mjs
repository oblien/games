import { openLab } from '/home/games/online/testkit/lab.mjs';
const out = '/tmp/claude-0/s/473610495019/scratchpad/work/mosslight/shots/';
const t0 = Date.now(), log = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ...a);
const lab = await openLab({ game: 'mosslight', players: 2, view: ['desktop', 'phone'], draw: ['first', false], latency: 40, jitter: 15, seconds: 330 });
log('open');
const shot = async (p, name) => { const t = Date.now(); try { await p.shot(out + name, { timeout: 60000 }); log('shot', name, ((Date.now() - t) / 1000).toFixed(1) + 's'); } catch (e) { log('no shot', name, e.message.split('\n')[0]); } };
try {
  const [a, b] = lab.players;
  for (const p of [a, b]) await p.until(() => window.__qa?.frame.me?.seen, null, { timeout: 60000 });
  log('both in the world'); await shot(a, 'a-island.jpg');
  await b.eval(() => window.__qa.session.act('ring', { event: 'hotduck' }));
  await b.until(() => window.__qa.frame.fest?.phase === 'play' && window.__qa.frame.ents.length > 2, null, { timeout: 60000 }); log('play');
  await shot(a, 'a-play.jpg');
  await b.until(() => window.__qa.frame.fest?.phase === 'free' && !window.__qa.frame.event, null, { timeout: 150000 }); log('home again');
  log('net host', JSON.stringify(await a.eval(() => window.__qa.session.net.stats)).slice(0, 420));
  log('makeHost'); await a.makeHost ? await a.makeHost(b) : 0;
  await b.until(() => window.__qa.session.net.phase === 'live', null, { timeout: 20000 });
  log('after makeHost', JSON.stringify(await b.eval(() => ({ phase: window.__qa.frame.phase, slot: window.__qa.frame.slot, people: Object.entries(window.__qa.frame.people).map(([i, p]) => i + ' ' + p.name) }))));
  lab.assertClean(); log('clean');
} catch (e) { log('FAILED', e.message.slice(0, 900)); for (const p of lab.players) console.log('player', p.index, 'errors', p.errors.slice(0, 5)); } finally { await lab.close(); log('closed'); }
