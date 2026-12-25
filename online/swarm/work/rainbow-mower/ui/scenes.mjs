const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const insets = (page, touch) => page.evaluate((touch) => demo.ui.viewport({ width: innerWidth, height: innerHeight, insets: touch ? { top: 44, right: 0, bottom: 12, left: 0 } : { top: 0, right: 0, bottom: 0, left: 0 } }), touch);
const boot = async (page, o, touch) => {
  await page.evaluate((o) => boot(o), o);
  await insets(page, touch);
  await page.evaluate(() => demo.run(200));
};
const SEEN = { drive: 1, paint: 1, sell: 1, boost: 1, loop: 1, goose: 1 };
/** Buttons outside the screen, overlapping buttons, texts that are cut off */
export const audit = (page) => page.evaluate(() => {
  const all = [...document.querySelectorAll('.rm button')].filter((n) => n.offsetParent && getComputedStyle(n).visibility !== 'hidden' && n.getClientRects().length && !n.closest('[data-out]')).map((n) => ({ n, r: n.getBoundingClientRect(), t: (n.getAttribute('aria-label') || n.textContent).trim().slice(0, 20) }));
  const bad = [];
  for (const { r, t, n } of all) {
    if (n.closest('.sheet-b')) continue;
    if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) bad.push(`outside: ${t} ${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)}`);
  }
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
    const a = all[i].r, b = all[j].r, w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    if (w > 3 && h > 3 && !all[i].n.contains(all[j].n) && !all[j].n.contains(all[i].n) && !!all[i].n.closest('.veil') === !!all[j].n.closest('.veil')) bad.push(`overlap: ${all[i].t} / ${all[j].t} ${Math.round(w)}x${Math.round(h)}`);
  }
  for (const n of document.querySelectorAll('.rm .btn .lbl, .rm .opt b, .rm .picker b, .rm .lob-mode b, .rm .res-name, .rm .up-n, .rm .card b, .rm h1, .rm .vote b')) if (n.offsetParent && n.closest('button,.panel,.res-bar,.res-h,.opt') && n.scrollWidth > n.clientWidth + 2 && getComputedStyle(n).display !== 'inline') bad.push('cut: ' + n.textContent);
  for (const s of document.querySelectorAll('.rm .screen')) for (const c of s.children) { const r = c.getBoundingClientRect(); if (r.height && (r.top < -1 || r.bottom > innerHeight + 1 || r.right > innerWidth + 1)) bad.push('block outside: ' + c.className + ' ' + Math.round(r.top) + '..' + Math.round(r.bottom)); }
  return bad;
});
const report = async (page, name, what) => {
  const bad = await audit(page);
  if (bad.length) console.log(name, what, bad.join(' | '));
};
const match = (mode, ms, before = '') => async (page) => page.evaluate(async ({ mode, ms, SEEN }) => {
  demo.profile.save({ hints: SEEN });
  for (const c of demo.clients) c.title(false);
  if (mode !== 'rumble') { demo.host.act('option', { key: 'mode', value: mode }); await demo.run(300); }
  demo.host.act('start');
  await demo.run(4200);
  demo.own = true;
  demo.drive[demo.clients.indexOf(demo.clients[0])] = (f, c, s) => c.steer(Math.sin(s * 0.5), Math.cos(s * 0.5));
  await demo.run(ms);
}, { mode, ms, SEEN });
export const scenes = {
  async title(page, { touch, shot, name }) {
    await boot(page, { solo: true, stored: { v: 1, xp: 460, look: [2, 2, 1, 0, 0, 0, 0] } }, touch);
    await page.evaluate(() => (demo.clients[0].title(true), demo.run(4000)));
    await wait(500);
    await report(page, name, 'title');
    await shot();
    await page.evaluate(() => (demo.ui.debug.openSheet('looks'), demo.run(100)));
    await wait(500);
    await report(page, name, 'looks');
    await shot('-looks');
    await page.evaluate(() => (demo.ui.debug.closeSheet(), demo.ui.debug.openSheet('settings'), demo.run(100)));
    await wait(500);
    await shot('-settings');
  },
  async hud(page, { touch, shot, name }) {
    await boot(page, { solo: true }, touch);
    await match('rumble', 24000)(page);
    await page.evaluate(async () => {
      const w = demo.world, m = w.mowers[0];
      m.item = 3; m.coins = 260; m.combo = 0.6;
      await demo.run(500);
    });
    await wait(350);
    await report(page, name, 'hud');
    await shot();
  },
  async lobby(page, { touch, shot, name }) {
    await boot(page, { solo: false, seats: 4, as: name === 'phone' || name === 'landscape' ? 1 : 0, stored: { v: 1, xp: 460, look: [2, 2, 1, 0, 0, 0, 0] } }, touch);
    await page.evaluate(async () => { demo.clients[2].act('ready', { ready: true }); await demo.run(3000); });
    await wait(400);
    await report(page, name, 'lobby');
    await shot();
    await page.evaluate(async () => { demo.host.act('option', { key: 'mode', value: 'feud' }); await demo.run(600); });
    await wait(300);
    await report(page, name, 'lobby feud');
    await shot('-feud');
  },
  async results(page, { touch, shot, name }) {
    await boot(page, { solo: false, seats: 5, as: 1 }, touch);
    await match('rumble', 9000)(page);
    await page.evaluate(async () => { const w = demo.world; w.mowers[1].stat.by[0] = 12; w.t = w.len - 1; await demo.run(3500); });
    await page.evaluate(async () => { demo.ui.debug.results(2.6); await demo.run(40); });
    await wait(300);
    await shot('-count');
    await page.evaluate(async () => { demo.ui.debug.results(9); await demo.run(60); demo.ui.debug.results(9); await demo.run(40); });
    await wait(700);
    await report(page, name, 'results');
    await shot();
  },
  async feud(page, { touch, shot, name }) {
    await boot(page, { solo: false, seats: 4, as: 1 }, touch);
    await match('feud', 6500)(page);
    await wait(300);
    await shot('-fence');
    await page.evaluate(async () => { await demo.run(500); });
  },
  async garden(page, { touch, shot, name }) {
    await boot(page, { solo: true }, touch);
    await match('garden', 14000)(page);
    await wait(300);
    await report(page, name, 'garden');
    await shot();
    await page.evaluate(async () => { const w = demo.world, s = demo.f.arena.shop, m = w.mowers[0]; if (s) { demo.own = false; m.x = s.x; m.z = s.z; m.vx = m.vz = 0; if (w.rules) w.till = 400; } await demo.run(500); });
    await wait(400);
    await report(page, name, 'shop');
    await shot('-shop');
  },
};
