// Contact sheets of the stage: many scenes, cameras and staged events in one browser slot.
// node dev/world-look.mjs spring "summer;shot=title" "winter;at=-20,1;look=9" --out /some/folder/name
// Keys of a picture: shot seconds at=x,z,yaw look=distance,pitch,yaw me page fire=name@secondsBefore@x@z&key=value|name@...
// --phone portrait cells, --plain stand-in figures, --cols 2, --size 780x440, --per 4 pictures per sheet
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { drawGate, withBrowser } from '../../../testkit/browser.mjs';

const args = process.argv.slice(2), flag = (f) => args.includes(f) && !!args.splice(args.indexOf(f), 1), take = (f, other) => {
  const i = args.indexOf(f);
  return i < 0 ? other : args.splice(i, 2)[1];
};
const phone = flag('--phone'), plain = flag('--plain'), [w, h] = take('--size', phone ? '390x780' : '780x440').split('x').map(Number), cols = Number(take('--cols', phone ? 4 : 2)), per = Number(take('--per', 4));
const out = path.resolve(take('--out', path.join(process.env.KATUN_OUT ?? os.tmpdir(), 'world')));
const value = (v) => (v.includes(',') ? v.split(',').map(Number) : v !== '' && !isNaN(v) ? Number(v) : v === 'true' ? true : v === 'false' ? false : v === 'null' ? null : v);
const jobs = args.map((job) => {
  const [scene, ...rest] = job.split(';'), o = { scene, label: job.slice(0, 70) };
  for (const kv of rest.filter(Boolean)) {
    const at = kv.indexOf('='), k = kv.slice(0, at), v = kv.slice(at + 1);
    if (k !== 'fire') o[k] = value(v);
    else o.fire = v.split('|').map((one) => {
      const [head, ...more] = one.split('&'), [name, age = 0.3, x, z] = head.split('@');
      return [Number(age), name, Object.fromEntries(more.map((m) => { const i = m.indexOf('='); return [m.slice(0, i), value(m.slice(i + 1))]; })), x === undefined ? null : [Number(x), Number(z)]];
    });
  }
  return o;
});
fs.mkdirSync(path.dirname(out), { recursive: true });
const bundle = (figures) => build({ entryPoints: [path.join(import.meta.dirname, 'world-page.js')], bundle: true, format: 'iife', write: false, logLevel: 'silent', alias: { 'katun-figures': path.join(import.meta.dirname, figures) } });
let made;
try {
  made = await bundle(plain ? 'world-figures.js' : '../src/actors/actors.js');
} catch (e) {
  console.log('the real figures do not build right now, using stand-ins:', String(e.message).split('\n')[1]);
  made = await bundle('world-figures.js');
}
const page = out + '-page.html';
fs.writeFileSync(page, `<!doctype html><meta charset=utf-8><style>html,body{margin:0;overflow:hidden}body{position:relative;width:100vw;height:100vh}</style><body><script>window.__sheet=${JSON.stringify([w, h, cols, phone])}</script><script>${made.outputFiles[0].text.replace(/<\/script/g, '<\\/script')}</script>`);
let bad = 0;
await withBrowser(async (browser) => {
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await context.addInitScript(drawGate, true);
  const tab = await context.newPage();
  tab.on('pageerror', (e) => (bad++, console.log('ERROR', String(e.stack ?? e).slice(0, 900))));
  tab.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall/.test(m.text()) && (bad++, console.log(m.type(), m.text().slice(0, 1500))));
  await tab.goto('file://' + page);
  await tab.waitForFunction(() => window.__world?.ready);
  let count = 0, sheets = 0;
  // Saved after every picture: a slow machine may hit the time limit in the middle of a sheet.
  const save = async () => {
    const full = count >= per, url = await tab.evaluate((end) => window.__world.sheet(end), full), file = out + '-' + sheets + '.jpg';
    fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
    if (full) (console.log(file), sheets++, (count = 0));
  };
  for (const o of jobs) {
    const t0 = Date.now(), r = await tab.evaluate((p) => window.__world.draw(p), o).catch((e) => ({ error: e.message.slice(0, 1200) }));
    if (r.error) {
      bad++;
      console.log(o.label, 'FAILED', r.error);
      continue;
    }
    console.log(o.label.padEnd(44), r.calls, 'draws', Math.round(r.triangles / 1000) + 'k triangles', o.twice ? 'usually ' + r.usual[0] + ' / ' + Math.round(r.usual[1] / 1000) + 'k' : '', r.programs + ' programs', r.geometries + ' geometries', 'js ' + r.js + ' ms, worst ' + r.worst, 'fx ' + r.fx, (Date.now() - t0) / 1000 + ' s');
    count++;
    await save();
  }
}, { seconds: 150, label: 'katun-3d world' });
process.exitCode = bad ? 1 : 0;
