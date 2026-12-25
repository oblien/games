// Paints the original's canvas textures once in a real browser and saves them as PNG. node tools/world/paint.mjs <folder>
import fs from 'node:fs';
import path from 'node:path';
import { withBrowser } from '../../../../testkit/browser.mjs';
import { bundle, ORIGINAL } from './original.mjs';
import { patch } from './patches.mjs';

const out = path.resolve(process.argv[2] ?? 'paint');
fs.mkdirSync(out, { recursive: true });
await bundle(path.join(import.meta.dirname, 'entry.js'), out + '/entry.iife.js', { format: 'iife', patch });
await withBrowser(async (browser) => {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.log('PAGE ERROR', String(e.stack).slice(0, 600)));
  await page.route('**/*', (r) => {
    const p = decodeURIComponent(new URL(r.request().url()).pathname);
    if (p === '/') return r.fulfill({ contentType: 'text/html', body: '<!doctype html><script src="entry.js"></script>' });
    if (p === '/entry.js') return r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(out + '/entry.iife.js') });
    const f = path.join(ORIGINAL, '..', p.slice(1));
    return fs.existsSync(f) ? r.fulfill({ body: fs.readFileSync(f) }) : r.fulfill({ status: 404, body: '' });
  });
  await page.goto('http://archery.test/');
  const pictures = await page.evaluate(() => {
    const X = window.X, png = (t) => (t.image ?? t.map.image).toDataURL('image/png');
    return {
      wood: png(X.woodlandAtlas()), grass: png(X.grassSprites()), firs: png(X.firAtlas()), vine: png(X.vineTex()), ivy: png(X.ivyTex()), leaf: png(X.ivyLeafMap()),
      signs: png(X.atlasTex()), awning: png(X.awningTex()), timber: png(X.timberTex()), pane: png(X.leadedGlass()),
      hang0: png(X.tournamentCloth(0, true)), hang1: png(X.tournamentCloth(1, true)), hang2: png(X.tournamentCloth(2, true)),
      flag0: png(X.tournamentCloth(0, false)), flag1: png(X.tournamentCloth(1, false)), flag2: png(X.tournamentCloth(2, false)),
    };
  });
  for (const [name, url] of Object.entries(pictures)) fs.writeFileSync(out + '/' + name + '.png', Buffer.from(url.split(',')[1], 'base64'));
  console.log(Object.keys(pictures).join(' '));
}, { seconds: 80, label: 'archery paint' });
