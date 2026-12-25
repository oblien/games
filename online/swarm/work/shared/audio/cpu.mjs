import { build } from 'esbuild';
import { readdirSync, readFileSync } from 'node:fs';
import { withBrowser } from '/home/games/online/testkit/browser.mjs';
const code = (await build({ entryPoints: ['cpu-page.js'], bundle: true, minify: true, format: 'iife', write: false })).outputFiles[0].text;
const HZ = 100;
function tree(root) { const kids = {}; for (const p of readdirSync('/proc')) if (/^\d+$/.test(p)) try { const s = readFileSync(`/proc/${p}/stat`, 'utf8'); const pp = s.slice(s.lastIndexOf(')') + 2).split(' ')[1]; (kids[pp] ??= []).push(p); } catch {} const out = []; const walk = (p) => { for (const k of kids[p] || []) { out.push(k); walk(k); } }; walk(String(root)); return out; }
function threads() { const m = {}; for (const p of tree(process.pid)) { let cmd = ''; try { cmd = readFileSync(`/proc/${p}/cmdline`, 'utf8'); } catch {} const type = /--type=([\w-]+)/.exec(cmd)?.[1] || 'browser'; let list = []; try { list = readdirSync(`/proc/${p}/task`); } catch {} for (const t of list) try { const s = readFileSync(`/proc/${p}/task/${t}/stat`, 'utf8'); const name = s.slice(s.indexOf('(') + 1, s.lastIndexOf(')')); const f = s.slice(s.lastIndexOf(')') + 2).split(' '); m[`${type}/${name}/${t}`] = (+f[11] + +f[12]) / HZ; } catch {} } return m; }
await withBrowser(async (browser) => {
  const page = await browser.newPage();
  page.on('console', (m) => console.log(m.text()));
  await page.setContent('<!doctype html><body>x</body>');
  await page.addScriptTag({ content: code });
  await page.mouse.click(10, 10);
  await page.evaluate(() => window.audio.settled());
  await page.waitForTimeout(500);
  for (const [label, song, heat, sfx] of [['idle graph', null, 0, 0], ['20 sfx/s', null, 0, 20], ['cozy 0.2', 'cozy', 0.2, 0], ['sunny 0.6', 'sunny', 0.6, 0], ['battle 1.0', 'battle', 1, 0], ['battle 1.0 + 20 sfx/s', 'battle', 1, 20]]) {
    await page.evaluate(([s, h, x]) => window.go(s, h, x), [song, heat, sfx]);
    await page.waitForTimeout(1500);
    const a = threads(), t0 = Date.now();
    await page.waitForTimeout(4000);
    const b = threads(), dt = (Date.now() - t0) / 1000;
    const rows = Object.keys(b).map((k) => [k, ((b[k] - (a[k] ?? 0)) / dt) * 100]).filter((r) => r[1] > 0.4 && r[0].startsWith('renderer')).sort((x, y) => y[1] - x[1]);
    console.log(label.padEnd(24), rows.map(([k, v]) => k.split('/')[1] + ' ' + v.toFixed(1) + '%').join(', '), JSON.stringify(await page.evaluate(() => window.audio.stats())));
  }
}, { seconds: 58 });
