import { openLab } from '/home/games/online/testkit/lab.mjs';
const out = '/tmp/claude-0/s/473610495019/scratchpad/work/mosslight/shots/';
const t0 = Date.now(), log = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ...a);
const lab = await openLab({ game: 'mosslight', players: 2, view: ['desktop', 'phone'], draw: ['first', 'first'], latency: 40, jitter: 15, seconds: 220 });
log('open');
try {
  const [a, b] = lab.players;
  for (const p of [a, b]) await p.until(() => window.__qa?.frame.me?.seen, null, { timeout: 90000 });
  log('both in the world');
  const sum = () => { const f = window.__qa.frame; return { phase: f.phase, fest: f.fest?.phase, slot: f.slot, actors: f.actors.map((x) => [x.i, x.name, +x.x.toFixed(1), +x.y.toFixed(1), +x.z.toFixed(1), x.mode, x.st.form]), ents: f.ents.map((e) => e.kind), warn: window.__net?.stats?.warnings }; };
  log(JSON.stringify(await a.eval(sum))); log(JSON.stringify(await b.eval(sum)));
  await a.shot(out + 'a-island.jpg'); await b.shot(out + 'b-island.jpg');
  await a.eval(() => window.__qa.setTempo(0.35));
  await b.eval(() => window.__qa.session.act('ring', { event: 'hotduck' }));
  await b.until(() => window.__qa.frame.fest?.phase === 'call', null, { timeout: 20000 }); log('call');
  await b.until(() => window.__qa.frame.fest?.phase === 'play' && window.__qa.frame.ents.length > 2, null, { timeout: 40000 }); log('play');
  await a.shot(out + 'a-play.jpg'); await b.shot(out + 'b-play.jpg');
  log(JSON.stringify(await a.eval(sum))); log(JSON.stringify(await b.eval(sum)));
  await b.until(() => window.__qa.frame.fest?.phase === 'home', null, { timeout: 80000 }); log('home', JSON.stringify(await b.eval(() => window.__qa.frame.fest.last)));
  log('stats', JSON.stringify(await a.stats()).slice(0, 700));
  lab.assertClean(); log('clean');
} catch (e) { log('FAILED', e.message.slice(0, 900)); for (const p of lab.players) console.log('player', p.index, 'errors', p.errors.slice(0, 5), 'logs', p.logs.slice(-6)); } finally { await lab.close(); log('closed'); }
