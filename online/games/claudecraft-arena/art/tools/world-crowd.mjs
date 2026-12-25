// Bakes the spectators of both arenas from our own fighter models: node art/tools/world-crowd.mjs -> art/export/world/crowd.webp
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import sharp from 'sharp';
import { withBrowser } from '../../../../testkit/browser.mjs';

const here = dirname(fileURLToPath(import.meta.url)), models = join(here, '../export/fighters'), out = join(here, '../export/world/crowd.webp');
const code = (await build({ entryPoints: [join(here, 'world-crowd-page.js')], bundle: true, write: false, format: 'iife', logLevel: 'error' })).outputFiles[0].text;
await withBrowser(async (browser) => {
  const page = await browser.newPage();
  page.on('console', (m) => /error|warn/.test(m.type()) && !/GPU stall|swiftshader/i.test(m.text()) && console.log('  page: ' + m.text().slice(0, 600)));
  page.on('pageerror', (e) => console.log('  page error: ' + e.message));
  await page.route('http://bake.local/**', (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/') return route.fulfill({ contentType: 'text/html', body: '<!doctype html><body></body>' });
    return route.fulfill({ body: readFileSync(join(models, path.replace('/fighters/', ''))), contentType: 'application/octet-stream' });
  });
  await page.goto('http://bake.local/');
  await page.addScriptTag({ content: code });
  const { url, cut } = await page.evaluate(() => window.bakeCrowd());
  for (const row of cut) console.log('  ' + row.join(' '));
  const { size, width, height } = await sharp(Buffer.from(url.split(',')[1], 'base64')).resize(1024).webp({ quality: 84, alphaQuality: 92, effort: 5, smartSubsample: true }).toFile(out);
  console.log('crowd', width + 'x' + height, (size / 1024).toFixed(0) + ' KB');
}, { seconds: 240, label: 'claudecraft crowd' });
