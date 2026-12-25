// node shots.mjs <view> <out dir> <job> <job> ...   job: name|js|wait ms   one browser page for all pictures
import { mkdirSync } from 'node:fs';
import { openLab } from '/home/games/online/testkit/lab.mjs';
const [view, dir, ...jobs] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const t0 = Date.now(), lab = await openLab({ game: '/home/games/online/games/store-clerk/dist/dev/world', players: 1, room: false, view, draw: false, seconds: 700 });
const p = lab.host;
console.log('open', Date.now() - t0);
async function snap(path) {
  await p.eval((n) => new Promise((done) => { window.__qaDraw = true; const step = () => (n-- > 0 ? requestAnimationFrame(step) : done()); step(); }), 3);
  await p.page.screenshot({ path, type: 'jpeg', quality: 88, timeout: 40000 });
  await p.eval('window.__qaDraw = false');
}
try {
  for (const job of jobs) {
    const [name, js, wait = '1500'] = job.split('|');
    if (js) { const r = await p.eval('(() => { window.__qaDraw = true; let r; try { r = eval(' + JSON.stringify(js) + '); if (/open\\(/.test(' + JSON.stringify(js) + ')) for (const q of __demo.parts) q.update?.(0.016, 0.016); } finally { window.__qaDraw = false; } return typeof r === "object" ? null : r; })()'); if (r !== undefined && r !== null) console.log(name, JSON.stringify(r)); }
    await p.page.waitForTimeout(Number(wait));
    if (!name.startsWith('-')) await snap(`${dir}/${name}.jpg`);
    console.log(name, 'done', Date.now() - t0, JSON.stringify(await p.eval('__demo.stats()')));
  }
} catch (e) { console.log('FAIL', e.message); }
console.log('errors', JSON.stringify(p.errors).slice(0, 1500));
await lab.close();
