// node tour.mjs --sizes desktop,landscape,phone,small --states title,lobby,play --mode heist --people 4 --me 0 [--tag name] [--solo] [--cols 2] [--run "js"]
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { withBrowser } from '/home/games/online/testkit/browser.mjs';
const require = createRequire('/home/games/online/'), { build } = require('esbuild'), sharp = require('sharp');
const opt = (n, o) => { const i = process.argv.indexOf('--' + n); return i > 0 ? (process.argv[i + 1]?.startsWith('--') || process.argv[i + 1] === undefined ? true : process.argv[i + 1]) : o; };
const G = '/home/games/online/games/archery', here = import.meta.dirname, out = join(here, '..', 'pics/'), mode = opt('mode', 'heist'), tag = opt('tag', 't'), map = opt('map', 'auto');
mkdirSync(out, { recursive: true });
const SIZE = { desktop: [960, 540, 0, 70], wide: [1280, 720, 0, 70], landscape: [780, 390, 1, 64], phone: [390, 780, 1, 64], small: [320, 568, 1, 60], big: [430, 932, 1, 64], tablet: [820, 1180, 1, 70] };
const sizes = opt('sizes', 'desktop,landscape,phone,small').split(','), states = opt('states', 'play').split(','), t0 = Date.now(), log = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ...a);
const js = (await build({ entryPoints: [join(here, 'demo.js')], bundle: true, write: false, format: 'iife', platform: 'browser', target: 'es2022', nodePaths: ['/home/games/node_modules'], logLevel: 'error', define: { 'process.env.NODE_ENV': '"production"' },
  plugins: opt('audio') ? [] : [{ name: 'silent', setup(b) { b.onResolve({ filter: /shared\/audio\.js$/ }, () => ({ path: join(here, 'silent.js') })); } }] })).outputFiles[0].text;
const css = (await build({ entryPoints: [G + '/src/style.css'], bundle: true, write: false, external: ['*.woff2', '*.webp', '*.png', '*.jpg'], logLevel: 'error' })).outputFiles[0].text;
const html = `<!doctype html><html><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1"><style>html,body{margin:0;height:100%;overflow:hidden;background:#000}#root{position:fixed;inset:0;overflow:hidden}
#onvo{position:fixed;left:0;right:0;top:var(--g);height:46px;display:flex;justify-content:space-between;padding:0 var(--g);box-sizing:border-box;pointer-events:none;z-index:99;--g:16px}#onvo b{height:46px;border-radius:99px;background:rgb(20 22 28/.62);color:#fff;font:600 14px/46px system-ui;padding:0 16px}</style><link rel=stylesheet href=style.css><body><div id=root></div><div id=onvo><b>Archery</b><b>Invite &nbsp; Voice &nbsp; ...</b></div><script src=demo.js></script></body></html>`;
const type = { '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.html': 'text/html', '.png': 'image/png', '.jpg': 'image/jpeg' };
const serve = (route) => {
  const path = new URL(route.request().url()).pathname;
  if (path === '/') return route.fulfill({ body: html, contentType: 'text/html' });
  if (path === '/demo.js') return route.fulfill({ body: js, contentType: 'text/javascript' });
  if (path === '/style.css') return route.fulfill({ body: css, contentType: 'text/css' });
  for (const base of [G + '/dist-ui/dist/site', G + '/art/export', G + '/dist/site']) { const f = join(base, base.endsWith('export') ? path.replace('/assets/', '/') : path); if (existsSync(f)) return route.fulfill({ body: readFileSync(f), contentType: type[extname(f)] ?? 'application/octet-stream' }); }
  return route.fulfill({ status: 404, body: '' });
};
/** Things on screen that must not cover each other, must stay inside the safe area, must be big enough to touch and to read. */
const audit = ({ touch, top }) => {
  const W = innerWidth, H = innerHeight, bad = [], vis = (n) => { const r = n.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || !n.checkVisibility?.({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true })) return null; return r; };
  const root = document.querySelector('#root .st') ?? document.querySelector('#root'), deep = (sel) => [...root.querySelectorAll(sel)];
  const name = (n) => (n.className?.baseVal ?? n.className ?? n.tagName).toString().split(' ')[0] + (n.dataset?.name ? ':' + n.dataset.name : n.dataset?.kind ? ':' + n.dataset.kind : '');
  const sheet = root.querySelector('.ar-sheet>div,.st-modal-in'), front = (n) => !sheet || sheet.contains(n);
  const HUD = ['.ar-clock', '.ar-side', '.ar-feed', '.ar-decree', '.ar-rank', '.ar-stack', '.ar-skill', '.ar-btn', '.ar-card', '.ar-change', '.ar-out', '.ar-heck', '.ar-wait', '.ar-say', '.ar-prompt', '.ar-banner', '.ar-toast', '.ar-tip', '.ar-cross'], items = [];
  for (const sel of HUD) for (const n of deep(sel)) { const r = vis(n); if (r) items.push([name(n), r, n]); }
  const soft = new Set(['ar-toast|ar-banner']);
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
    const [a, p, x] = items[i], [b, q2, y] = items[j];
    if (x.contains(y) || y.contains(x) || (a === 'ar-clock' && b === 'ar-side') || (a === 'ar-side' && b === 'ar-clock') || soft.has(a + '|' + b)) continue;
    const w = Math.min(p.right, q2.right) - Math.max(p.left, q2.left), h = Math.min(p.bottom, q2.bottom) - Math.max(p.top, q2.top);
    if (w > 2 && h > 2) bad.push('overlap ' + a + ' x ' + b + ' ' + w.toFixed(0) + 'x' + h.toFixed(0));
  }
  for (const [n, r, el] of items) if (r.top < top - 1 || r.left < -1 || r.right > W + 1 || r.bottom > H + 1) if (!['ar-banner'].includes(n)) bad.push('outside ' + n + ' ' + [r.left, r.top, r.right, r.bottom].map((v) => v.toFixed(0)));
  const scrollers = (n) => { for (let p = n.parentElement; p; p = p.parentElement) { const s = getComputedStyle(p); if (/auto|scroll/.test(s.overflowY + s.overflowX) && (p.scrollHeight > p.clientHeight + 2 || p.scrollWidth > p.clientWidth + 2)) return p; } return null; };
  for (const n of deep('button,[role=button],input')) { const r = vis(n); if (!r || !front(n)) continue; const c = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2), sc = scrollers(n);
    if (!sc && (r.top < top - 1 || r.bottom > H + 1 || r.left < -1 || r.right > W + 1)) bad.push('button outside ' + name(n) + ' "' + (n.textContent || n.ariaLabel || '').slice(0, 20) + '" ' + [r.left, r.top, r.right, r.bottom].map((v) => v.toFixed(0)));
    if (touch && (r.width < 43.5 || r.height < 43.5)) bad.push('small target ' + name(n) + ' "' + (n.textContent || n.ariaLabel || '').slice(0, 20) + '" ' + r.width.toFixed(0) + 'x' + r.height.toFixed(0));
    if (!sc && c && !n.contains(c) && !c.contains(n) && r.bottom < H && r.top > 0) bad.push('covered ' + name(n) + ' "' + (n.textContent || '').slice(0, 20) + '" by ' + name(c)); }
  const small = new Map();
  for (const n of deep('*')) { const own = [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()); if (!own || !vis(n) || !front(n)) continue; const size = parseFloat(getComputedStyle(n).fontSize) * Math.min(1, (n.getBoundingClientRect().height / (n.offsetHeight || 1)) || 1); if (touch && size < 12.9) small.set(name(n.closest('[class]') ?? n) + '>' + n.tagName, size.toFixed(1) + ' "' + n.textContent.slice(0, 16) + '"');
    const cs = getComputedStyle(n); if (cs.overflow !== 'visible' && n.scrollWidth > n.clientWidth + 2 && cs.textOverflow === 'ellipsis') small.set('cut ' + name(n.closest('[class]') ?? n), n.textContent.slice(0, 30)); }
  for (const [k, v] of small) bad.push('text ' + k + ' ' + v);
  return bad;
};
const pics = {}, S = {
  none: async () => {},
  title: async (p) => p.waitForFunction(() => __qa.ui.screen === 'title'),
  options: async (p) => { await p.evaluate(() => [...document.querySelectorAll('.ar-b')].find((b) => /options/i.test(b.textContent)).click()); await p.waitForFunction(() => __qa.ui.screen === 'lobby'); },
  lobby: async (p) => { await p.waitForFunction(() => __qa.ui.screen === 'lobby'); await p.evaluate(() => { document.querySelector('.ar-wait')?.offsetParent && document.querySelector('.ar-wait').click(); }); await p.evaluate(() => { __qa.all.slice(1, 3).forEach((c) => c.net.act('ready', { ready: true })); }); await p.waitForTimeout(300); },
  open: async (p) => { await p.waitForFunction(() => __qa.ui.screen === 'lobby'); await p.evaluate(() => [...document.querySelectorAll('.ar-b')].find((b) => /warm/i.test(b.textContent))?.click()); await p.waitForTimeout(500); },
  sheet: async (p) => { await p.evaluate(() => document.querySelector('.ar-what').click()); await p.waitForTimeout(250); },
  unsheet: async (p) => { await p.evaluate(() => __ui.screens.closeSheet()); },
  how: async (p) => { await p.evaluate(() => [...document.querySelectorAll('.ar-b')].find((b) => /how to/i.test(b.textContent)).click()); await p.waitForTimeout(500); },
  settings: async (p) => { await p.evaluate(() => document.querySelector('.ar-b[aria-label=Settings]').click()); await p.waitForTimeout(500); },
  escape: async (p) => { await p.keyboard.press('Escape'); await p.evaluate(() => { document.querySelectorAll('.st-modal button').forEach((b) => /close|got it|done|ok/i.test(b.textContent + b.ariaLabel) && b.click()); }); await p.waitForTimeout(400); },
  start: async (p) => { await p.evaluate(([m, mp]) => { const h = __qa.all.find((c) => c.net.isHost); h.net.act('option', { key: 'mode', value: m }); h.net.act('option', { key: 'map', value: mp }); }, [mode, map]); await p.waitForTimeout(200); await p.evaluate(() => { __qa.all.forEach((c) => c.net.act('ready', { ready: true })); __qa.all.find((c) => c.net.isHost).net.act('start'); }); },
  countdown: async (p) => { await S.start(p); await p.waitForFunction(() => __qa.ui.screen === 'countdown', null, { polling: 'raf' }); await p.waitForTimeout(150); },
  play: async (p) => {
    if (await p.evaluate(() => __qa.ui.screen !== 'play')) { if (await p.evaluate(() => __qa.ui.screen !== 'countdown')) await S.start(p); await p.waitForFunction(() => __qa.state.mode !== 'warmup' && __qa.ui.screen === 'play' && __qa.state.me?.alive, null, { timeout: 15000 }); }
    await p.waitForTimeout(4600);
    await p.evaluate((n) => { const w = __qa.world, a = w.archers[__qa.state.me.i]; for (let i = 0; i < n; i++) (w.made++, a.hats.push({ id: w.nextHat++, k: (i * 5 + 1) % 24, o: (a.slot + 1) % w.archers.length })); a.ult = 100; a.safeUntil = w.time + 1e6; }, Number(opt('hats', 4)));
    await p.waitForTimeout(700);
  },
  banner: async (p) => { if (await p.evaluate(() => __qa.ui.screen !== 'play')) { await S.start(p); await p.waitForFunction(() => __qa.state.mode !== 'warmup' && __qa.ui.screen === 'play' && __qa.state.me?.alive, null, { timeout: 15000 }); } await p.waitForTimeout(1300); },
  hit: async (p) => {
    await p.evaluate(() => { const w = __qa.world, i = __qa.state.me.i, foe = w.archers.find((a) => a.team !== w.archers[i].team && a.slot !== i) ?? w.archers.find((a) => a.slot !== i), mate = w.archers.find((a) => a.slot !== i && a !== foe) ?? foe;
      w.m.dec = { k: 'heads', from: w.time, until: w.time + 12000 }; w.stands.forEach((s) => { if (!s.hats.length) for (let k = 0; k < (s.team ? 11 : 14); k++) w.made++, s.hats.push({ id: w.nextHat++, k: k % 22, o: k % w.archers.length }); });
      const l = __qa.state.look; foe.x = w.archers[i].x + Math.cos(l.yaw) * 9; foe.z = w.archers[i].z + Math.sin(l.yaw) * 9; foe.st.revealed = w.time + 9000;
      w.events.push(['hit', { i, by: foe.slot, d: 34, h: 0, hp: 66, k: 'arrow', a: 0, ox: 0, oy: 1, oz: 0 }], ['pop', { i: foe.slot, by: i, n: 3, left: 0, why: 'tower' }], ['defeat', { i: mate.slot, by: foe.slot, how: 'arrow', h: 1, n: 2, dbl: 0, dist: 20, back: 3.5 }], ['bank', { i: mate.slot, t: 0, k: 3, o: foe.slot, n: 14, row: 2 }], ['heal', { i, n: 50 }]);
      w.archers[i].hp = 66; });
    await p.waitForTimeout(150); await p.evaluate(() => { const w = __qa.world, i = __qa.state.me.i, foe = w.archers.find((a) => a.team !== w.archers[i].team && a.slot !== i) ?? w.archers.find((a) => a.slot !== i); w.events.push(['hit', { i: foe.slot, by: i, d: 72, h: 1, hp: 28, k: 'arrow', a: 0, ox: 0, oy: 1, oz: 0 }]); });
    await p.waitForTimeout(230);
  },
  splat: async (p) => { await p.evaluate(() => { const i = __qa.state.me.i; __qa.world.events.push(['splat', { i, by: 1, x: 0, y: 0, z: 0 }], ['decree', { k: 'moon', on: 1 }]); }); await p.waitForTimeout(420); },
  draw: async (p) => { await p.evaluate(() => { window.__hands = (c) => ({ ...c, draw: true }); }); await p.waitForTimeout(650); },
  undraw: async (p) => { await p.evaluate(() => { window.__hands = null; }); await p.waitForTimeout(200); },
  defeated: async (p) => {
    await p.evaluate(() => { const w = __qa.world, i = __qa.state.me.i, a = w.archers[i], foe = w.archers.find((x) => x.team !== a.team && x.slot !== i) ?? w.archers.find((x) => x.slot !== i); const own = a.hats[0]; a.hats = a.hats.slice(1); foe.hats.push(own); a.alive = false; a.hp = 0; a.respawnAt = w.time + 1e6; w.events.push(['defeat', { i, by: foe.slot, how: 'arrow', h: 1, n: 4, dbl: 0, dist: 12, back: 30 }]); });
    await p.waitForFunction(() => !__qa.state.me.alive); await p.waitForTimeout(1500);
  },
  heckler: async (p) => { await p.evaluate(() => { const w = __qa.world, i = __qa.state.me.i, a = w.archers[i]; a.alive = false; a.out = true; a.respawnAt = Infinity; w.events.push(['sit', { i, on: 1 }]); }); await p.waitForFunction(() => __qa.state.me.out); await p.waitForTimeout(1000); },
  board: async (p) => { await p.evaluate(() => __ui.hud.board(true)); await p.waitForTimeout(400); },
  unboard: async (p) => { await p.evaluate(() => __ui.hud.board(false)); },
  results: async (p) => { await p.evaluate(() => { const w = __qa.world; for (const a of w.archers) { a.c.defeats = 3 + a.slot; a.c.downs = 9 - a.slot; a.c.banked = 2 * a.slot; a.c.heads = a.slot % 4; a.c.shots = 40; a.c.hits = 12 + a.slot; a.c.taken = 9; } if (w.m.ends) w.m.ends = w.time + 200; w.m.over = 0; }); await p.waitForFunction(() => __qa.ui.screen === 'results' || (__qa.world.m.ends && (__qa.world.m.ends = __qa.world.time), false), null, { timeout: 20000, polling: 300 }); await p.waitForTimeout(3300); },
  details: async (p) => { await p.evaluate(() => [...document.querySelectorAll('.ar-b')].find((b) => /details/i.test(b.textContent)).click()); await p.waitForTimeout(300); },
  loading: async (p) => { await p.evaluate(() => { __ui.loading ??= null; __qa.ui.loading(0.62); }); await p.waitForTimeout(900); },
};
await withBrowser(async (browser) => {
  for (const touch of [0, 1]) {
    const own = sizes.filter((s) => SIZE[s][2] === touch);
    if (!own.length) continue;
    const [w, h, , top] = SIZE[own[0]], context = await browser.newContext({ viewport: { width: w, height: h }, ...(touch ? { hasTouch: true, isMobile: true } : {}), deviceScaleFactor: 1 });
    await context.route('**/*', serve);
    const p = await context.newPage();
    p.on('pageerror', (e) => console.log('PAGE ERROR', e.message)); p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/404/.test(m.text())) console.log('console', m.text().slice(0, 300)); });
    const q = new URLSearchParams({ people: opt('people', 4), me: opt('me', 0), ...(opt('solo') ? { solo: 1 } : {}), inset: JSON.stringify({ top, right: 0, bottom: 0, left: 0 }) });
    await p.goto('http://ui.demo/?' + q);
    await p.waitForFunction(() => window.__qa?.state?.ready && !!__qa.state.me, null, { timeout: 20000 });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(500);
    if (opt('run')) log('run', JSON.stringify(await p.evaluate(opt('run'))));
    if (touch) await p.evaluate(() => { __ui.controls.input.poll(0); });
    for (const s of states) {
      const [name, quiet] = s.split('!');
      try { await S[name](p); } catch (e) { console.log('STATE', name, 'failed:', e.message.split('\n')[0]); }
      if (quiet !== undefined) continue;
      await p.evaluate(() => { __qa.speed = 0; __qa.paint = true; });
      for (const size of own) {
        await p.setViewportSize({ width: SIZE[size][0], height: SIZE[size][1] });
        await p.evaluate(([t, g]) => { __qa.inset({ top: t, right: 0, bottom: 0, left: 0 }); document.getElementById('onvo').style.setProperty('--g', g + 'px'); }, [SIZE[size][3], SIZE[size][3] - 54]);
        await p.waitForTimeout(name === 'hit' || name === 'splat' ? 60 : 260);
        const file = out + tag + '-' + name + '-' + size + '.jpg';
        await p.screenshot({ path: file, type: 'jpeg', quality: 90 });
        (pics[size] ??= []).push(file);
        const bad = await p.evaluate(audit, { touch: !!touch, top: SIZE[size][3] });
        if (bad.length) console.log('AUDIT ' + name + ' ' + size + ': ' + bad.slice(0, Number(opt('max', 14))).join(' | ') + (bad.length > 14 ? ' ... ' + bad.length : ''));
      }
      await p.evaluate(() => { __qa.speed = 1; __qa.paint = false; });
      log(name, touch ? 'touch' : 'desktop');
    }
    const errors = await p.evaluate(() => [__errors, __qa.room.errors.map((e) => String(e.error?.stack ?? e.error))].flat());
    if (errors.length) console.log('ERRORS', errors.length, errors[0]);
    await context.close();
  }
}, { seconds: Number(opt('seconds', 100)), label: 'archery ui demo' });
for (const s in pics) {
  const [w, h] = SIZE[s], cols = Number(opt('cols', 0)) || Math.max(1, Math.min(pics[s].length, Math.floor(1950 / w))), rows = Math.ceil(pics[s].length / cols);
  const parts = pics[s].map((f, i) => ({ input: f, left: (i % cols) * (w + 6), top: Math.floor(i / cols) * (h + 6) }));
  await sharp({ create: { width: cols * (w + 6), height: rows * (h + 6), channels: 3, background: '#f0f' } }).composite(parts).jpeg({ quality: 88 }).toFile(out + 'sheet-' + tag + '-' + s + '.jpg');
  console.log(out + 'sheet-' + tag + '-' + s + '.jpg');
}
log('done');
