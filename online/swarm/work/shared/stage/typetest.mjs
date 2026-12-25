import { withBrowser } from '/home/games/online/testkit/browser.mjs';
import { buildTypeface } from './type.gen.js';
const W = '/tmp/claude-0/s/473610495019/scratchpad/work/shared/stage/shots/';
const names = process.argv[2]?.split(',') ?? ['round', 'comic', 'nib', 'tech', 'pixel'];
const text = process.argv[3] ?? '';
await withBrowser(async (b) => {
  const page = await (await b.newContext({ viewport: { width: 1500, height: 300 * names.length } })).newPage();
  page.on('console', (m) => console.log(m.text()));
  await page.setContent('<body style="margin:0;background:#fff;color:#1a1530">');
  for (const n of names) {
    const data = [...buildTypeface(n)];
    await page.evaluate(async ([n, data, text]) => {
      const f = new FontFace('X' + n, new Uint8Array(data).buffer);
      try { await f.load(); document.fonts.add(f); } catch (e) { console.log(n, 'FAILED', e.message); }
      const d = document.createElement('div');
      d.style.cssText = 'height:300px;overflow:hidden;padding:6px 16px;box-sizing:border-box;border-bottom:1px solid #ccc;font-family:X' + n + ',serif;font-size:56px;line-height:1.12;white-space:nowrap';
      d.innerHTML = text ? text : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ<br>abcdefghijklmnopqrstuvwxyz<br>0123456789 !?.,:;-+=/()&%#*×…\'"<br>Žarko Đorđe Čuljić Škoda Łódź Ångström';
      document.body.append(d);
    }, [n, data, text]);
  }
  await page.waitForTimeout(200);
  await page.screenshot({ path: W + 'type.png' });
}, { seconds: 40, label: 'type' });
