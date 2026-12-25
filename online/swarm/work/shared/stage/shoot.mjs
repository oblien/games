// node shoot.mjs skins screens sizes [tag]   e.g. node shoot.mjs glass,comic title,lobby d,p,l
import { withBrowser } from '/home/games/online/testkit/browser.mjs';
import { build } from '/home/games/node_modules/esbuild/lib/main.js';
import { writeFileSync, mkdirSync } from 'node:fs';
const W = '/tmp/claude-0/s/473610495019/scratchpad/work/shared/stage';
const [, , skins = 'glass', screens = 'title', sizes = 'd', tag = ''] = process.argv;
const SIZE = { d: [1280, 720, { top: 70, right: 0, bottom: 0, left: 0 }, false], p: [390, 844, { top: 64, right: 0, bottom: 20, left: 0 }, true], l: [844, 390, { top: 64, right: 0, bottom: 0, left: 0 }, true], s: [320, 568, { top: 60, right: 0, bottom: 0, left: 0 }, true], k: [2560, 1440, { top: 70, right: 0, bottom: 0, left: 0 }, false], t: [820, 1180, { top: 70, right: 0, bottom: 0, left: 0 }, true] };
const out = await build({ entryPoints: [W + '/demo.js'], bundle: true, format: 'iife', write: false, target: 'es2022', logLevel: 'warning', absWorkingDir: '/' });
mkdirSync(W + '/shots', { recursive: true });
const html = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0;overflow:hidden;background:#000"><canvas id="scene" style="position:fixed;inset:0;width:100%;height:100%"></canvas><div id="root" style="position:fixed;inset:0"></div><script>' + out.outputFiles[0].text.replace(/<\/script/g, '<\\/script') + '</script>';
writeFileSync(W + '/demo.html', html);
await withBrowser(async (browser) => {
  await Promise.all(sizes.split(',').map(async (size) => {
    const [width, height, insets, touch] = SIZE[size];
    const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => console.log('PAGEERROR', size, e.message, (e.stack || '').split('\n').slice(1, 4).join(' | ')));
    page.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log('CONSOLE', size, m.text()));
    await page.setContent(html);
    await page.evaluate((i) => (window.__insets = i), insets);
    for (const skin of skins.split(','))
      for (const screen of screens.split(',')) {
        await page.evaluate(([skin, screen]) => { if (window.__skin !== skin || /how|settings|count|go|announce|wheel|joining|hostaway|board|hud/.test(screen)) demo.make(skin); window.__skin = skin; if (screen === 'icons' || screen === 'faces') demo[screen](); else demo.screens[screen](); }, [skin, screen]);
        await page.waitForFunction(() => !window.stage || /Stage/.test(stage.root.style.getPropertyValue('--st-display')), null, { timeout: 20000 }).catch(() => console.log('no typeface', skin, screen));
        await page.waitForTimeout(/title|loading/.test(screen) ? 1900 : screen === 'count' || screen === 'go' ? 420 : /results|teamwin|emoji/.test(screen) ? 2300 : 1150);
        await page.screenshot({ path: `${W}/shots/${skin}-${screen}-${size}${tag}.jpg`, type: 'jpeg', quality: 88 });
      }
    await ctx.close();
  }));
}, { seconds: 100, label: 'stage-shoot' });
console.log('done');
