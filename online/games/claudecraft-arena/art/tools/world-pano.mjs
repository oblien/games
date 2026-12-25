// Paints everything further away than the first hills onto four pictures per arena: node art/tools/world-pano.mjs [tusk|lion ...]
// The original landscape has 330k triangles, 400 trees and a 16 MP sky. As a panorama it costs one draw call per quarter turn.
// Run art/tools/world.mjs first, it writes the far landscape into WORLD_WORK. Needs one browser slot for one to two minutes.
import { readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import sharp from 'sharp';
import { library } from '../../../../shared/build.mjs';
import { withBrowser } from '../../../../testkit/browser.mjs';

const here = dirname(fileURLToPath(import.meta.url)), out = join(here, '../export/world'), source = library('claudecraft-arena/assets'), work = process.env.WORLD_WORK || join(tmpdir(), 'claudecraft-world');
const ids = process.argv.slice(2).length ? process.argv.slice(2) : ['tusk', 'lion'];
const code = (await build({ entryPoints: [join(here, 'world-pano-page.js')], bundle: true, write: false, format: 'iife', logLevel: 'error' })).outputFiles[0].text;
await withBrowser(async (browser) => {
  const page = await browser.newPage();
  page.on('console', (m) => /error|warn/.test(m.type()) && !/GPU stall|swiftshader/i.test(m.text()) && console.log('  page: ' + m.text().slice(0, 900)));
  page.on('pageerror', (e) => console.log('  page error: ' + e.message));
  await page.route('http://bake.local/**', (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/') return route.fulfill({ contentType: 'text/html', body: '<!doctype html><body></body>' });
    const file = path.startsWith('/src/') ? join(source, path.slice(5)) : join(work, path.slice(6));
    return route.fulfill({ body: readFileSync(file), contentType: file.endsWith('.webp') ? 'image/webp' : 'application/octet-stream' });
  });
  await page.goto('http://bake.local/');
  await page.addScriptTag({ content: code });
  for (const id of ids) {
    const began = Date.now(), pictures = await page.evaluate((name) => window.bake(name), id);
    let bytes = 0;
    for (const [i, url] of pictures.entries()) bytes += (await sharp(Buffer.from(url.split(',')[1], 'base64')).removeAlpha().flip().webp({ quality: 83, effort: 5, smartSubsample: true }).toFile(join(out, id, 'pano_' + i + '.webp'))).size;
    console.log(id, 'panorama', ((Date.now() - began) / 1000).toFixed(0) + ' s,', (bytes / 1024).toFixed(0) + ' KB');
  }
}, { seconds: 420, label: 'claudecraft panorama' });
