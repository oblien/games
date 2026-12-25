// Quick looks at a built game in the real ONVO player.
// node cli.mjs shot <id> [--players 2] [--view desktop,phone] [--wait 2500] [--solo] [--out dir] [--run "js in every game frame"] [--then "js after the wait"]
// node cli.mjs stats <id>      frame rate, draw calls, triangles and errors
// node cli.mjs serve <id>      keep a room server open and print the address (script format only in a normal browser)
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { openLab } from './lab.mjs';

const [command, id, ...rest] = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = rest.indexOf('--' + name);
  return i < 0 ? fallback : rest[i + 1]?.startsWith('--') || rest[i + 1] === undefined ? true : rest[i + 1];
};
if (!command || !id) {
  console.log('Usage: node cli.mjs shot|stats|serve <game id> [--players n] [--view desktop,phone,landscape,small,wide] [--wait ms] [--solo] [--out dir] [--run js] [--then js]');
  process.exit(1);
}
const players = Number(flag('players', flag('solo') ? 1 : 2));
const view = String(flag('view', 'desktop')).split(',');
const lab = await openLab({
  game: id,
  players,
  view,
  room: !flag('solo'),
  draw: command === 'serve' ? true : 'first',
  seconds: command === 'serve' ? 36000 : Number(flag('seconds', 110)),
  label: 'cli ' + command + ' ' + id,
});
try {
  if (command === 'serve') {
    console.log('Open ' + lab.url + ' (Ctrl+C stops the server)');
    await new Promise((r) => process.once('SIGINT', r));
  } else {
    const run = flag('run');
    if (typeof run === 'string') for (const p of lab.players) console.log('player ' + p.index + ':', JSON.stringify(await p.eval(run)));
    await lab.host.page.waitForTimeout(Number(flag('wait', 2500)));
    const then = flag('then');
    if (typeof then === 'string') for (const p of lab.players) console.log('player ' + p.index + ':', JSON.stringify(await p.eval(then)));
    if (command === 'shot') {
      const dir = String(flag('out', join(tmpdir(), 'onvo-testkit', 'shots')));
      for (const p of lab.players) console.log(await p.shot(join(dir, id.split('/').at(-1) + '-' + p.index + '-' + (view[p.index] ?? view.at(-1)) + '.jpg')));
    }
    for (const p of lab.players) {
      const s = await p.stats();
      console.log('player ' + p.index + ': ' + s.draws + ' draw calls, ' + Math.round(s.triangles) + ' triangles, ' + Math.round(await p.fps(1000)) + ' fps without drawing' + (p.errors.length ? '\n  ERRORS ' + p.errors.slice(0, 5).join('\n  ') : ''));
    }
    console.log('ready after ' + JSON.stringify(lab.timings) + ' s');
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
await lab.close();
