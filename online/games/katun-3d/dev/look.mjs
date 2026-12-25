// Photographs staged scenes without a network. Waits for a browser slot like every other test.
// node dev/look.mjs spring storm winter           pictures of the play camera into the scratch folder, with draw calls and triangles
// node dev/look.mjs modes:page=1 loads:distance=9 --size 960x540 --phone --out /some/folder
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { drawGate, withBrowser } from '../../../testkit/browser.mjs';
import { SCENE_NAMES } from '../src/dev/puppet.js';

const args = process.argv.slice(2), take = (flag, other) => {
  const i = args.indexOf(flag);
  return i < 0 ? other : args.splice(i, 2)[1];
};
const phone = args.includes('--phone') && !!args.splice(args.indexOf('--phone'), 1), [w, h] = take('--size', phone ? '390x780' : '960x540').split('x').map(Number);
const out = path.resolve(take('--out', path.join(process.env.KATUN_OUT ?? os.tmpdir(), 'katun-look')));
for (const job of args) if (!SCENE_NAMES.includes(job.split(':')[0])) throw Error('No scene ' + job + '. There are: ' + SCENE_NAMES.join(' '));
const jobs = (args.length ? args : ['spring']).map((job) => {
  const [name, ...rest] = job.split(':');
  return [name, Object.fromEntries(rest.join(':').split(';').filter(Boolean).map((kv) => { const [k, v] = kv.split('='); return [k, k === 'shot' ? v : v.includes(',') ? v.split(',').map(Number) : Number(v)]; })), job.replace(/[^a-z0-9]+/gi, '-')];
});
fs.mkdirSync(out, { recursive: true });
const made = await build({ entryPoints: [path.join(import.meta.dirname, 'page.js')], bundle: true, format: 'iife', write: false, logLevel: 'error' });
const page = path.join(out, 'page.html');
fs.writeFileSync(page, '<!doctype html><meta charset=utf-8><style>html,body{margin:0;overflow:hidden;background:#dcebd8}body{position:relative;width:100vw;height:100vh}</style><body><script>' + made.outputFiles[0].text.replace(/<\/script/g, '<\\/script') + '</script>');
let bad = 0;
await withBrowser(async (browser) => {
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await context.addInitScript(drawGate, true);
  const tab = await context.newPage();
  tab.on('pageerror', (e) => (bad++, console.log('ERROR', String(e.stack ?? e).slice(0, 700))));
  tab.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall/.test(m.text()) && (bad++, console.log(m.type(), m.text().slice(0, 900))));
  await tab.goto('file://' + page);
  await tab.waitForFunction(() => window.__look?.ready);
  for (const [name, o, file] of jobs) {
    const t0 = Date.now(), r = await tab.evaluate(([n, p]) => window.__look.draw(n, p), [name, o]).catch((e) => ({ error: e.message.slice(0, 900) }));
    if (r.error) {
      bad++;
      console.log(name, 'FAILED', r.error);
      continue;
    }
    fs.writeFileSync(path.join(out, file + '.jpg'), Buffer.from(r.url.split(',')[1], 'base64'));
    console.log(path.join(out, file + '.jpg'), r.calls, 'draws', Math.round(r.triangles / 1000) + 'k triangles', r.programs, 'programs', r.geometries, 'geometries', (Date.now() - t0) / 1000 + ' s');
  }
}, { seconds: 110, label: 'katun-3d look' });
process.exitCode = bad ? 1 : 0;
