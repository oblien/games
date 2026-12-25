// Look at one part of the game without the rest: builds src/dev/<demo>.js as its own tiny game and photographs it in the real
// ONVO player. Every demo has its own output folder, so several people can work at the same time. dist/ is never touched.
//
//   node tools/preview.mjs fighters                                    one desktop picture
//   node tools/preview.mjs fx --view desktop,phone --wait 3000         several screens
//   node tools/preview.mjs fx --run "location.hash"                    run JS in the game frame first, prints the result
//   node tools/preview.mjs fx --shots 4 --every 400 --step "__demo.next()"   a series, with JS before every picture
//
// A demo exports mount(root, game) like the real game. Pictures and numbers are printed at the end.
import { mkdirSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from '../../../shared/build.mjs';
import { openLab } from '../../../testkit/lab.mjs';

const dir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [demo, ...rest] = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = rest.indexOf('--' + name);
  return i < 0 ? fallback : rest[i + 1]?.startsWith('--') || rest[i + 1] === undefined ? true : rest[i + 1];
};
if (!demo || !existsSync(join(dir, 'src/dev', demo + '.js'))) {
  console.log('Demos: ' + readdirSync(join(dir, 'src/dev')).filter((f) => f.endsWith('.js')).join(' '));
  process.exit(1);
}
const home = join(dir, 'dist-preview', demo);
mkdirSync(home, { recursive: true });
writeFileSync(join(home, 'onvo.json'), JSON.stringify({ game: 'claudecraft-preview', title: 'Preview ' + demo, category: 'dev', description: 'Preview', online: true, guests: true, capacity: 8, pointer_lock: true }));
const folders = String(flag('assets', 'world,fighters,fx,ui,sound')).split(',');
const files = Object.fromEntries(folders.filter((f) => existsSync(join(dir, 'art/export', f)) && readdirSync(join(dir, 'art/export', f)).length).map((f) => ['assets/' + f + '/', join(dir, 'art/export', f)]));
await build({ dir: home, format: 'html', entry: join(dir, 'src/dev', demo + '.js'), css: existsSync(join(dir, 'src/style.css')) ? join(dir, 'src/style.css') : null, files, quiet: true });
if (flag('build')) process.exit(0);

const view = String(flag('view', 'wide')).split(',');
/** A picture of a heavy scene on a busy computer without a GPU: draw a few whole frames, hold the animation loop, then photograph. */
async function picture(p, path) {
  mkdirSync(dirname(path), { recursive: true });
  const f = p.frame;
  await p.draw(true);
  await f.evaluate(
    (n) =>
      new Promise((done) => {
        const end = performance.now() + 70000;
        const step = () => (n-- > 0 && performance.now() < end ? requestAnimationFrame(step) : done());
        step();
      }),
    2,
  );
  await f.evaluate(() => {
    window.__held = [];
    window.__raf ??= window.requestAnimationFrame;
    window.requestAnimationFrame = (fn) => (window.__held.push(fn), -1);
  });
  await p.page.waitForTimeout(250);
  await p.page.screenshot({ path, type: 'jpeg', quality: 90, timeout: 60000 });
  await f.evaluate(() => {
    window.requestAnimationFrame = window.__raf;
    for (const fn of window.__held.splice(0)) window.requestAnimationFrame(fn);
  });
  await p.draw(false);
  return path;
}

const lab = await openLab({ game: home, players: view.length, view, room: false, draw: 'first', seconds: Number(flag('seconds', 260)), label: 'preview ' + demo });
try {
  const run = flag('run');
  if (typeof run === 'string') for (const p of lab.players) console.log('run ' + p.index + ':', JSON.stringify(await p.eval(run)));
  for (const p of lab.players) await p.until(() => !window.__demo || window.__demo.ready !== false, null, { timeout: 60000, label: '__demo.ready' });
  await lab.host.page.waitForTimeout(Number(flag('wait', 1200)));
  const shots = Number(flag('shots', 1)), step = flag('step');
  for (let n = 0; n < shots; n++) {
    if (n) await lab.host.page.waitForTimeout(Number(flag('every', 400)));
    for (const p of lab.players) {
      if (typeof step === 'string') await p.eval(step);
      console.log(await picture(p, join(home, 'shots', (shots > 1 ? n + '-' : '') + (view[p.index] ?? 'wide') + '.jpg')));
    }
  }
  for (const p of lab.players) {
    const s = await p.stats();
    console.log('player ' + p.index + ': ' + s.draws + ' draw calls, ' + Math.round(s.triangles) + ' triangles' + (p.errors.length ? '\n  ERRORS ' + p.errors.slice(0, 5).join('\n  ') : ', no errors'));
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
await lab.close();
