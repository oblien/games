// One picture of any situation in the real player, alone with bots. The fastest way to see your work in the game.
// node tools/look.mjs out.jpg [--as yourPackage] [--mode heist] [--map aqueduct] [--view desktop|phone|landscape] [--hats 7] [--wait 3000] [--run "js in the page"] [--no-build]
// In --run: __qa.world is the host's world (sim/world.js), __qa.state the last ViewState, __qa.client, __qa.view, __qa.ui. Example: --run "__qa.world.archers[0].ult=100"
import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { mkdirSync } from 'node:fs';
import { openLab } from '../../../testkit/lab.mjs';

const args = process.argv.slice(2), out = resolve(args[0] ?? 'look.jpg');
const opt = (name, other) => (args.includes('--' + name) ? args[args.indexOf('--' + name) + 1] : other);
mkdirSync(dirname(out), { recursive: true });
if (!args.includes('--no-build')) execFileSync(process.execPath, ['build.mjs', ...(args.includes('--as') ? ['--as', opt('as')] : [])], { cwd: resolve(import.meta.dirname, '..'), stdio: 'inherit' });
const as = opt('as'), root = resolve(import.meta.dirname, '..');
const lab = await openLab({ game: as ? resolve(root, 'dist-' + as) : 'archery', players: 1, view: [opt('view', 'desktop')], draw: 'first', seconds: 100, label: 'archery look' });
try {
  const [me] = lab.players;
  await me.until(() => window.__qa?.state?.ready && !!window.__qa.state.me);
  const mode = opt('mode', 'warmup'), map = opt('map', 'auto');
  await me.eval((m) => __net.act('option', { key: 'map', value: m }), map);
  if (mode !== 'warmup') {
    await me.eval((m) => __net.act('option', { key: 'mode', value: m }), mode);
    await me.eval(() => __net.act('start'));
    await me.until(() => __qa.state.mode !== 'warmup' && __qa.ui.screen === 'play' && __qa.state.me?.alive);
  }
  const hats = Number(opt('hats', 0));
  if (hats) await me.eval((n) => { const w = __qa.world, a = w.archers[__qa.state.me.i]; for (let i = 0; i < n; i++) (w.made++, a.hats.push({ id: w.nextHat++, k: i % 24, o: (a.slot + 1) % w.archers.length })); }, hats);
  if (opt('run')) console.log(JSON.stringify(await me.eval(opt('run'))) ?? '');
  await me.page.waitForTimeout(Number(opt('wait', 2500)));
  await me.shot(out);
  console.log(JSON.stringify(await me.eval(() => ({ ...__qa.view.stats(), mode: __qa.state.mode, map: __qa.state.map.id, screen: __qa.ui.screen }))));
  lab.assertClean();
} finally {
  await lab.close();
}
console.log(out);
