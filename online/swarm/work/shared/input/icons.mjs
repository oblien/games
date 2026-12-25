import { withBrowser } from './bench.mjs';
import { icons } from '/home/games/online/shared/input.js';
await withBrowser(async (browser) => {
  const page = await browser.newPage({ viewport: { width: 1000, height: 820 }, deviceScaleFactor: 1.6 });
  await page.setContent('<body style="margin:0;background:#2b3345;color:#fff;font:600 12px system-ui;display:grid;grid-template-columns:repeat(9,1fr);gap:14px 6px;padding:14px">' +
    Object.entries(icons).map(([n, b]) => `<div style="text-align:center"><div style="display:inline-grid;place-items:center;width:72px;height:72px;border-radius:50%;background:#10141e"><svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${b}</svg></div><div style="margin-top:4px">${n}</div></div>`).join(''));
  await page.screenshot({ path: 'icons.png' });
}, { seconds: 30 });
