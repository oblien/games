import { openLab } from '/home/games/online/testkit/lab.mjs';
const [view = 'desktop', level = 'medium', tag = ''] = process.argv.slice(2);
const out = '/tmp/claude-0/s/473610495019/scratchpad/work/lof-plan/shots/';
const lab = await openLab({ game: 'league-of-football', players: 1, view: [view], draw: ['first'], seconds: 175, room: false });
const t0 = Date.now(), log = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1), ...a);
const [p] = lab.players;
const picture = async (name) => { await p.draw(true); await p.eval((l) => window.__qa.still(true, l), level); await p.shot(out + view + '-' + name + tag + '.jpg', { frames: 1 }); await p.eval(() => window.__qa.still(false)); log('shot ' + name); };
try {
  await p.until(() => window.__qa?.ready, null, 90000);
  log('ready, screen', await p.eval(() => window.__screen));
  await p.until(() => window.__screen === 'title', null, 40000); log('title'); await p.eval(() => window.__qa.tap('practice'));
  await p.until(() => window.__screen === 'lobby', null, 20000);
  log('screen', await p.eval(() => window.__screen));
  await picture('lobby');
  await p.eval(() => window.__qa.start({ half: 60, size: 3 }));
  await p.until(() => window.__qa.w.phase === 'play' && window.__qa.w.clock < 56, null, 40000);
  await picture('play');
  log(JSON.stringify(await p.eval(() => ({ phase: window.__qa.w.phase, clock: window.__qa.w.clock, me: window.__qa.client.me, screen: window.__screen }))));
} catch (e) { log('ERROR', e.message.split('\n')[0]); } finally { console.log('log', JSON.stringify(p.log ?? []).slice(0, 1200)); await lab.close(); }
