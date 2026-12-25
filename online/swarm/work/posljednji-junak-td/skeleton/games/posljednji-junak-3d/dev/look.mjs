// Photographs scenes of src/dev/fake.js with the real picture (no network, no rules).
//   node dev/look.mjs fight                      desktop 1280x720 at second 4
//   node dev/look.mjs horde --view phone --at 9  phone landscape. views: desktop phone portrait small
//   node dev/look.mjs megdan --plain             the schematic view
//   more: --map 5 --me 1 --out name --stats
import { build } from 'esbuild';
import { mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { withBrowser } from '../../../testkit/browser.mjs';

const args = process.argv.slice(2), scene = args[0]?.startsWith('--') || !args[0] ? 'fight' : args[0];
const opt = (name, fallback) => { const i = args.indexOf('--' + name); return i < 0 ? fallback : args[i + 1]?.startsWith('--') || args[i + 1] === undefined ? true : args[i + 1]; };
const size = { desktop: [1280, 720], phone: [844, 390], portrait: [390, 844], small: [320, 568] }[opt('view', 'desktop')];
const dir = opt('dir', process.env.LOOK_DIR ?? join(tmpdir(), 'junak-look')), at = Number(opt('at', 4)), out = opt('out', scene + '-' + opt('view', 'desktop'));
const code = `import { createView } from './src/${opt('plain', false) ? 'dev/plain' : 'view/index'}.js'; import { createFake } from './src/dev/fake.js';
window.boot = async () => {
  const root = document.body, layer = (z) => { const c = document.createElement('canvas'); c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:' + z; root.append(c); return c; };
  const canvas = layer(0), overlay = layer(1), view = createView({ root, canvas, overlay, game: null }), fake = createFake(${JSON.stringify(scene)}, { me: ${Number(opt('me', 0))}, map: ${Number(opt('map', 0))} });
  view.resize(innerWidth, innerHeight, { top: 0, right: 0, bottom: 0, left: 0 });
  const state = fake.at(${at}), t0 = performance.now();
  view.enter(state.run.place, { seed: 1 });
  for (let i = 0; i < 3000 && view.ready < 1; i++) { view.draw(state, 0); await new Promise((r) => setTimeout(r)); }
  const built = Math.round(performance.now() - t0);
  view.draw(state, 0); fake.done(); view.draw(fake.step(1 / 60), 1 / 60);
  const p = document.createElement('canvas'); p.width = innerWidth; p.height = innerHeight; const c = p.getContext('2d');
  for (const layer of [...root.querySelectorAll('canvas')].sort((a, b) => (a.style.zIndex || 0) - (b.style.zIndex || 0))) if (layer.width) c.drawImage(layer, 0, 0, p.width, p.height);
  return { url: p.toDataURL('image/jpeg', 0.9), built, stats: view.stats() };
};`;
const bundle = await build({ stdin: { contents: code, resolveDir: new URL('..', import.meta.url).pathname }, bundle: true, write: false, format: 'iife', target: 'es2022', minify: true, nodePaths: ['/home/games/node_modules'], define: { __FORMAT__: '"html"', __VARIANT__: '""' } });
await withBrowser(async (browser) => {
  const page = await browser.newPage({ viewport: { width: size[0], height: size[1] } });
  page.on('pageerror', (e) => console.log('PAGE ERROR', String(e.stack ?? e).slice(0, 900)));
  page.on('console', (m) => m.type() === 'error' && console.log(m.text().slice(0, 500)));
  await page.setContent('<!doctype html><body style="margin:0;background:#101c25;overflow:hidden"></body>');
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  const r = await page.evaluate(() => window.boot());
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, out + '.jpg'), Buffer.from(r.url.split(',')[1], 'base64'));
  console.log(join(dir, out + '.jpg'), 'ready after', r.built, 'ms', JSON.stringify(r.stats));
}, { seconds: 200, label: 'posljednji-junak look ' + scene });
