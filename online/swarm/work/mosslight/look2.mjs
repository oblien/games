import { openLab } from '/home/games/online/testkit/lab.mjs';
const out = '/tmp/claude-0/s/473610495019/scratchpad/work/mosslight/shots/';
const t0 = Date.now(), log = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ...a);
const lab = await openLab({ game: 'mosslight', players: 2, view: ['landscape', 'phone'], draw: ['first', 'first'], latency: 40, jitter: 15, seconds: 420 });
log('open');
const shot = async (p, name) => { const t = Date.now(); try { await p.shot(out + name, { timeout: 100000 }); log('shot', name, ((Date.now() - t) / 1000).toFixed(1) + 's'); } catch (e) { log('no shot', name, e.message.split('\n')[0]); } };
try {
  const [a, b] = lab.players;
  for (const p of [a, b]) await p.until(() => window.__qa?.frame.me?.seen, null, { timeout: 90000 });
  log('both in the world');
  const sum = () => { const f = window.__qa.frame; return { phase: f.phase, fest: f.fest?.phase, slot: f.slot, now: Math.round(f.now), actors: f.actors.map((x) => [x.i, x.name, +x.x.toFixed(1), +x.y.toFixed(1), +x.z.toFixed(1), x.mode, x.st.form]), ents: f.ents.map((e) => e.kind + ':' + e.owner) }; };
  // walk with the keyboard for a second
  const p0 = await a.eval(() => ({ x: window.__qa.frame.me.x, z: window.__qa.frame.me.z }));
  await a.focusGame(); await a.hold('w', 1200);
  const p1 = await a.eval(() => ({ x: window.__qa.frame.me.x, z: window.__qa.frame.me.z }));
  log('walked', Math.hypot(p1.x - p0.x, p1.z - p0.z).toFixed(2), 'm', JSON.stringify(p1), 'guest sees', JSON.stringify(await b.eval(() => { const h = window.__qa.frame.actors[0]; return { x: h.x, z: h.z }; })));
  log('draws', JSON.stringify(await a.stats()));
  await b.eval(() => window.__qa.session.act('ring', { event: 'hotduck' }));
  await b.until(() => window.__qa.frame.fest?.phase === 'call', null, { timeout: 20000 }); log('call');
  await b.until(() => window.__qa.frame.fest?.phase === 'play' && window.__qa.frame.ents.length > 2, null, { timeout: 60000 }); log('play');
  log('host', JSON.stringify(await a.eval(sum))); log('guest', JSON.stringify(await b.eval(sum)));
  await shot(b, 'b-play.jpg'); await shot(a, 'a-play.jpg');
  log('fps', (await a.fps()).toFixed(0), (await b.fps()).toFixed(0), JSON.stringify(await a.stats()));
  await b.until(() => window.__qa.frame.fest?.phase === 'home', null, { timeout: 150000 }); log('home', JSON.stringify(await b.eval(() => window.__qa.frame.fest.last)));
  await b.until(() => window.__qa.frame.fest?.phase === 'free', null, { timeout: 30000 }); log('free again');
  await shot(a, 'a-island.jpg');
  log('net', JSON.stringify(await a.eval(() => window.__qa.session.net.stats)).slice(0, 500));
  lab.assertClean(); log('clean');
} catch (e) { log('FAILED', e.message.slice(0, 900)); for (const p of lab.players) console.log('player', p.index, 'errors', p.errors.slice(0, 5)); } finally { await lab.close(); log('closed'); }
