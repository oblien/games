// node shoot.mjs <view> <list.json | -> : list = [[name, js], ...]. One browser, many pictures of the world demo.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { mkdirSync } from 'node:fs';
import { openLab } from '/home/games/online/testkit/lab.mjs';
const game = '/home/games/online/games/claudecraft-arena', out = '/tmp/claude-0/s/473610495019/scratchpad/swarm/shots/claudecraft-arena/world';
mkdirSync(out, { recursive: true });
const [view, list, seconds = '280'] = process.argv.slice(2), shots = JSON.parse(readFileSync(list, 'utf8'));
execFileSync('node', [game + '/tools/preview.mjs', 'world', '--assets', 'world', '--build'], { stdio: 'inherit' });
const lab = await openLab({ game: game + '/dist-preview/world', players: 1, view: [view], room: false, draw: 'first', seconds: Number(seconds), label: 'claudecraft world' });
const p = lab.players[0], f = () => p.frame;
try {
  await p.until(() => window.__demo && window.__demo.ready !== false, null, { timeout: 120000, label: 'ready' });
  for (const [name, js] of shots) {
    const t0 = Date.now();
    const result = await p.eval('(async () => { ' + js + '; for (let i = 0; i < 600 && window.__demo.ready === false; i++) await new Promise((r) => setTimeout(r, 100)); return window.__demo.count(); })()');
    await p.draw(true);
    await f().evaluate((n) => new Promise((done) => { const end = performance.now() + 60000; const step = () => (n-- > 0 && performance.now() < end ? requestAnimationFrame(step) : done()); step(); }), 2);
    await f().evaluate(() => { window.__held = []; window.__raf ??= window.requestAnimationFrame; window.requestAnimationFrame = (fn) => (window.__held.push(fn), -1); });
    await p.page.waitForTimeout(150);
    await p.page.screenshot({ path: out + '/' + view + '-' + name + '.jpg', type: 'jpeg', quality: 88, timeout: 60000 });
    const s = await p.stats();
    await f().evaluate(() => { window.requestAnimationFrame = window.__raf; for (const fn of window.__held.splice(0)) window.requestAnimationFrame(fn); });
    await p.draw(false);
    console.log(name, s.draws + ' calls', Math.round(s.triangles) + ' tri |', result, ((Date.now() - t0) / 1000).toFixed(0) + ' s');
  }
  console.log('memory', await p.eval('window.__demo.memory()'));
} catch (e) { console.log('FAILED', e.message); }
console.log(p.errors.length ? 'ERRORS\n' + p.errors.slice(0, 6).map((e) => String(e).slice(0, 1800)).join('\n---\n') : 'no errors');
await lab.close();
