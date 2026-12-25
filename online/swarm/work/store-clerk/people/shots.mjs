// node shots.mjs <view> name=js [name=js ...]     several pictures of the people demo in one browser run
import { openLab } from '/home/games/online/testkit/lab.mjs';
const [view, ...jobs] = process.argv.slice(2), out = '/tmp/claude-0/s/473610495019/scratchpad/swarm/shots/store-clerk/people/';
import { mkdirSync } from 'node:fs';
mkdirSync(out, { recursive: true });
const lab = await openLab({ game: process.env.GAME ?? '/home/games/online/games/store-clerk/dist/dev/people', players: 1, view: [view], room: false, draw: 'first', seconds: 240, label: 'store-clerk people' });
const t0 = Date.now();
try {
  const p = lab.host;
  for (const j of jobs) {
    const i = j.indexOf('='), name = j.slice(0, i), [js, wait = '300', settle = '0'] = j.slice(i + 1).split('@@');
    const r = await p.eval(js);
    if (r !== undefined && r !== null) console.log(name, '->', typeof r === 'string' ? r.slice(0, 1500) : JSON.stringify(r));
    await p.page.waitForTimeout(Number(wait));
    await p.shot(out + name + '-' + view + '.jpg', { settle: Number(settle) });
    const s = await p.stats();
    console.log(name, ((Date.now() - t0) / 1000).toFixed(0) + ' s', s.draws, 'draws', Math.round(s.triangles), 'triangles', p.errors.length ? 'ERRORS ' + [...new Set(p.errors)].slice(0, 4).join('\n') : '');
  }
} catch (e) {
  console.log('FAILED', e.message, lab.host?.errors?.slice(0, 5).join('\n'));
}
await lab.close();
