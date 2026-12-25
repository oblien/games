// Renders all 47 stones and the 6 seeds with the ORIGINAL ray-traced glass shader into transparent pictures.
// The original page runs in a queued browser with one hook added, its own main loop never starts. Finished files are skipped, so run it again until it says "complete".
//   node tools/bake-gems.mjs                       art/gems/<kind>.webp (daylight), <kind>u.webp (under UV), s<seed>.webp
//   node tools/bake-gems.mjs --only 37,s2          some of them again
//   node tools/bake-gems.mjs --px 512 --seconds 100
// Afterwards: node tools/atlas.mjs
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { withBrowser } from '../../../testkit/browser.mjs';
import { library } from '../../../shared/build.mjs';

const arg = (name, fallback) => { const i = process.argv.indexOf('--' + name); return i < 0 ? fallback : process.argv[i + 1]; };
const out = join(import.meta.dirname, '../art/gems'), px = +arg('px', 512), seconds = +arg('seconds', 100), only = arg('only', '')?.split(',').filter(Boolean);
mkdirSync(out, { recursive: true });

/** The garden camera looks down steeply, the stones are drawn from lower, the way painted game sprites cheat. Radians. */
const PITCH = 0.5, SPIN = 0.24, ZOOM = 1.12;
const SPECIMEN = (kind) => 5000 + kind * 37; // which individual of its kind. Change one number here if a stone looks poor

const hook = `
window.__gem = (kind, id, px, pitch_, spin_, zoom_) => {
  const rec = { kind, id, seed: 0, care: [0, 0, 0, 1, 1, 1, 1] };
  sample?.free?.();
  sample = modelFor(rec); // the slow part, so both lights come from one specimen
  archiveView = rec; lab = true; auto = false; spin = spin_; pitch = pitch_; zoom = zoom_; wet = 0;
  resizeGL(px, px);
  return [0, 1].map((uv) => {
    light = { yaw: -46, tilt: 40, power: uv ? 120 : 108 }; wave = uv; charge = uv; shadowKey = '';
    render(0.6, false);
    return cv.toDataURL('image/png');
  });
};
window.__seed = (i, px) => {
  sample?.free?.();
  sample = seedMesh(i);
  archiveView = { kind: 0, id: 1, seed: i, care: [] }; lab = true; auto = false; spin = i * 0.18 + 0.22; pitch = 0.4; zoom = 1.3; wet = 0; shadowKey = ''; wave = 0; charge = 0;
  light = { yaw: -46, tilt: 40, power: 108 };
  resizeGL(px, px);
  render(0.6, false);
  return cv.toDataURL('image/png');
};
`;
let source = readFileSync(library('crystal-garden/game.js'), 'utf8');
const end = source.lastIndexOf('})();');
if (end < 0) throw Error('The original source looks different');
source = source.slice(0, end) + hook + source.slice(end);
const html = readFileSync(library('crystal-garden/index.html'), 'utf8');

const first = [37, 24, 34, 15, 8, 19], jobs = [...first, ...Array.from({ length: 47 }, (_, k) => k).filter((k) => !first.includes(k))].map(String);
for (let i = 0; i < 6; i++) jobs.push('s' + i);
const files = (name) => (name[0] === 's' ? [name] : [name, name + 'u']).map((n) => join(out, n + '.webp'));
const todo = only?.length ? only : jobs.filter((name) => !files(name).every((f) => existsSync(f)));
if (!todo.length) { console.log('complete'); process.exit(0); }

const t0 = Date.now(), done = [];
await withBrowser(async (browser) => {
  const page = await browser.newPage({ viewport: { width: 640, height: 640 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await page.route('http://bake.test/**', (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/') return route.fulfill({ contentType: 'text/html', body: html });
    if (path === '/game.js') return route.fulfill({ contentType: 'text/javascript', body: source });
    return route.fulfill({ status: 404, body: '' });
  });
  await page.goto('http://bake.test/');
  await page.waitForFunction(() => window.__gem, null, { timeout: 30000 });
  console.log('page ready', ((Date.now() - t0) / 1000).toFixed(1) + 's', errors.join(' | '));
  const until = Date.now() + (seconds - 12) * 1000;
  for (const name of todo) {
    if (Date.now() > until) break;
    const t = Date.now(), seed = name[0] === 's', n = parseInt(name.replace('s', ''));
    const urls = seed ? [await page.evaluate(([i, p]) => window.__seed(i, p), [n, px])] : await page.evaluate((a) => window.__gem(...a), [n, SPECIMEN(n), px, PITCH, SPIN, ZOOM]);
    for (const [i, url] of urls.entries()) await sharp(Buffer.from(url.split(',')[1], 'base64')).webp({ quality: 88, alphaQuality: 92 }).toFile(files(name)[i]);
    done.push(name + ' ' + (Date.now() - t) + 'ms');
  }
  if (errors.length) console.log('page errors', errors.slice(0, 5));
}, { seconds: seconds + 30, label: 'crystal-garden/bake' });
console.log(done.length, 'stones in', ((Date.now() - t0) / 1000).toFixed(0) + 's', done.join(', '), '| left', todo.length - done.length || 'none, complete');
writeFileSync(join(out, 'baked.txt'), done.join('\n') + '\n', { flag: 'a' });
