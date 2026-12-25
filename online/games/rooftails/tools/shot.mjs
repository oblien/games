// Real pictures from Chromium with the pretend match of src/dev/feed.js. Waits for a browser slot, then takes 30 to 60 s.
//   node tools/shot.mjs <name> [options]
//     <name>          your package key. The build goes to .dev/<name>/, so teams do not overwrite each other
//     --view plain    simple stand-in renderer (default: the real one in src/view)
//     --ui, --sound   include src/ui, src/audio (default: only the 3D picture)
//     --size desktop|wide|phone|landscape|small
//     --set '{"world":"market","role":"hider","kind":"barrel","x":2,"z":4,"yaw":30,"pitch":-10}'    see feed.set. Angles in degrees
//     --play 3        show event number 3 of the script in feed.js     --wait 600   ms before the picture     --out a.jpg
//     --more '[{"set":{"role":"ghost"},"play":2,"wait":300,"out":"b.jpg"}]'    more pictures from the same page, much cheaper than a new start
//     --eval 'document.title'    prints the value of an expression at the end
// Only the worlds named in --set and --more are built in. Pictures without --out go to .dev/pictures/.
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { openLab } from '../../../testkit/lab.mjs';
import { buildGame } from '../build.mjs';

const [name = 'look', ...rest] = process.argv.slice(2);
const flag = (key, or) => { const i = rest.indexOf('--' + key); return i < 0 ? or : rest[i + 1]?.startsWith('--') || rest[i + 1] === undefined ? true : rest[i + 1]; };
const dir = resolve(import.meta.dirname, '..'), folder = join(dir, '.dev/pictures'), set = JSON.parse(flag('set', '{}')), more = JSON.parse(flag('more', '[]'));
const worlds = [...new Set([set.world ?? 'greybox', ...more.map((m) => m.set?.world).filter(Boolean)])];
mkdirSync(folder, { recursive: true });
await buildGame({ dev: name, view: flag('view', 'real'), ui: !!flag('ui'), sound: !!flag('sound'), worlds, options: { world: worlds[0], role: set.role, phase: set.phase, seed: set.seed, script: set.script }, quiet: true });
const lab = await openLab({ game: join(dir, '.dev', name), players: 1, room: false, draw: 'first', view: flag('size', 'desktop'), seconds: Number(flag('seconds', 110)), label: 'rooftails ' + name });
try {
  const p = lab.host;
  await p.until(() => window.__dev?.ready, null, { timeout: 60000 });
  const jobs = [{ set, play: flag('play') === undefined ? undefined : Number(flag('play')), wait: Number(flag('wait', 600)), out: flag('out') }, ...more];
  for (const [i, job] of jobs.entries()) {
    await p.eval((s) => window.__dev.set(s), job.set ?? {});
    if (job.play !== undefined) await p.eval((n) => window.__dev.play(n), job.play);
    await p.page.waitForTimeout(job.wait ?? 400);
    console.log(await p.shot(resolve(job.out ?? join(folder, name + '-' + i + '.jpg'))));
  }
  console.log(JSON.stringify(await p.stats()), JSON.stringify(await p.eval(() => { const s = window.__dev.view.stats?.() ?? {}; return { calls: s.calls, triangles: s.triangles, programs: s.programs }; })));
  if (flag('eval')) console.log(JSON.stringify(await p.eval(flag('eval'))));
  if (p.errors.length) {
    console.log('ERRORS\n' + p.errors.slice(0, 6).join('\n'));
    process.exitCode = 1;
  }
} finally {
  await lab.close();
}
