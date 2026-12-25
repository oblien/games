// Pictures of the 3D view without a match: node test/world-lab/run.mjs <list.mjs> [out folder]
// list.mjs: export default [{ name, view: 'desktop' | 'phone' | 'land', open: {...}, js: 'lab.step(3)' }, ...]. One browser run for all.
import { build } from 'esbuild';
import { mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { withBrowser } from '../../../../testkit/browser.mjs';

const here = fileURLToPath(new URL('.', import.meta.url)), [, , list, outArg] = process.argv, out = resolve(outArg ?? join(tmpdir(), 'world-lab'));
mkdirSync(out, { recursive: true });
const shots = (await import(pathToFileURL(resolve(list)))).default;
const font = 'data:font/woff2;base64,' + (await import('node:fs')).readFileSync((await import('../../../../shared/build.mjs')).library('rainbow-mower/assets/lilita-one-latin-400-normal-87r-Z-Re.woff2')).toString('base64');
const code = (await build({ entryPoints: [join(here, 'page.js')], bundle: true, write: false, format: 'iife', target: 'es2022', nodePaths: [resolve(here, '../../../../../node_modules')], logLevel: 'warning' })).outputFiles[0].text;
const VIEWS = {
  desktop: { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 },
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  land: { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
};
const began = Date.now(), since = () => ((Date.now() - began) / 1000).toFixed(1) + ' s';
await withBrowser(
  async (browser) => {
    console.log('browser', since());
    for (const name of [...new Set(shots.map((s) => s.view ?? 'desktop'))]) {
      const context = await browser.newContext(VIEWS[name]), page = await context.newPage();
      page.on('pageerror', (e) => console.log('PAGE ERROR', e.message.slice(0, 1500)));
      page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|swiftshader|software/i.test(m.text()) && console.log(m.type(), m.text().slice(0, 1800)));
      await page.setContent('<!doctype html><style>@font-face{font-family:"Lilita One";src:url(' + font + ')}html,body{margin:0;height:100%;overflow:hidden;background:#7cc451;font-family:"Lilita One"}</style><body></body>');
      await page.evaluate(() => document.fonts.load('40px "Lilita One"'));
      await page.addScriptTag({ content: code });
      for (const s of shots.filter((q) => (q.view ?? 'desktop') === name)) {
        try {
          const info = await page.evaluate(({ open, js }) => { const a = open && lab.open(open); const b = js ? (0, eval)(js) : lab.step(2); return JSON.stringify(b ?? a); }, s);
          if (s.name) await page.screenshot({ path: join(out, s.name + '.jpg'), type: 'jpeg', quality: 90, timeout: 40000 });
          console.log((s.name ?? '-').padEnd(22), since(), info);
        } catch (e) { console.log(s.name, 'FAILED', e.message.slice(0, 600)); }
      }
      await context.close();
    }
  },
  { seconds: Number(process.env.SECONDS_LIMIT ?? 170), label: 'rainbow-mower world lab' },
);
