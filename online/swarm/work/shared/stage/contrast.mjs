// node contrast.mjs skins screens [d|p]   Measures the real contrast of every label and icon from pixels.
import { withBrowser } from '/home/games/online/testkit/browser.mjs';
import { build } from '/home/games/node_modules/esbuild/lib/main.js';
import sharpModule from '/home/games/node_modules/sharp/lib/index.js';
import { writeFileSync } from 'node:fs';
const sharp = sharpModule.default ?? sharpModule;
const W = '/tmp/claude-0/s/473610495019/scratchpad/work/shared/stage';
const [, , skins = 'glass', screens = 'lobby', size = 'd', limit = '3'] = process.argv;
const VIEW = { d: [1280, 720, 70, false], p: [390, 844, 64, true] }[size];
const out = await build({ entryPoints: [W + '/demo.js'], bundle: true, format: 'iife', write: false, target: 'es2022', logLevel: 'warning', absWorkingDir: '/', plugins: [{ name: 'src', setup(b) { b.onResolve({ filter: /\/shared\/stage\.js$/ }, () => ({ path: (process.env.STAGE || '/home/games/online/shared') + '/stage.js' })); } }] });
const html = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0;overflow:hidden;background:#000"><canvas id="scene" style="position:fixed;inset:0;width:100%;height:100%"></canvas><div id="root" style="position:fixed;inset:0"></div><script>' + out.outputFiles[0].text.replace(/<\/script/g, '<\\/script') + '</script>';
const lum = (r, g, b) => { const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const ratio = (a, b) => { const [x, y] = [lum(...a), lum(...b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const all = [];
await withBrowser(async (browser) => {
  const [width, height, top, touch] = VIEW, S = 1.5;
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch, deviceScaleFactor: S, reducedMotion: 'reduce' });
  const jobs = skins.split(',');
  await Promise.all([0, 1, 2].map(async () => { for (let skin; (skin = jobs.shift()); ) {
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await page.setContent(html);
  await page.evaluate((t) => (window.__insets = { top: t, right: 0, bottom: 0, left: 0 }), top);
  for (const screen of screens.split(',')) {
    await page.evaluate(([skin, screen]) => {
      const acc = /^(#[0-9a-f]{6})!(\w+)$/i.exec(screen); // '#ffd368!title': a game that changes only the accent
      demo.make(skin, acc ? { vars: { '--st-accent': acc[1] } } : {});
      if (acc) return demo.screens[acc[2]]();
      const m = /^(results|teams|side)#(\d+)$/.exec(screen); // the same screen in other player colours
      const P = demo.PALETTE;
      if (!m) return demo.screens[screen]();
      const at = +m[2] * 3, col = (i) => P[(at + i) % 12];
      if (m[1] === 'results') stage.results({ title: 'Mia wins!', subtitle: 'Round 3', rows: [0, 1, 2, 3].map((i) => ({ id: 'q' + i, name: 'Player ' + i, color: col(i), score: 2480 - i * 300 })), columns: [{ key: 'score', label: 'Score' }], awards: [0, 1, 2].map((i) => ({ icon: 'fire', title: 'Hot streak', player: 'q' + i, text: '7 hits' })), onRematch() {}, onLobby() {}, isHost: true, autoIn: 14 });
      if (m[1] === 'teams') stage.lobby({ def: { minPlayers: 2, maxPlayers: 8, teams: [{ name: 'Foxes', color: col(0) }, { name: 'Whales', color: col(1) }, { name: 'Moths', color: col(2) }], colors: true }, state: { phase: 'lobby', opts: {}, seats: { a: { team: 0, color: col(0) }, b: { team: 1 }, c: { team: 2 } } }, players: ['a', 'b', 'c'].map((id, i) => ({ id, index: i, name: 'Player ' + id, color: col(i), connected: true })), me: 'a', isHost: true, act() {} });
      if (m[1] === 'side') { stage.play(); stage.hud.score({ teams: [{ name: 'Foxes', color: col(0), score: 3 }, { name: 'Whales', color: col(1), score: 5 }] }); stage.hud.score({ key: 'l', list: [0, 1, 2].map((i) => ({ id: 'z' + i, name: 'Player ' + i, color: col(i), score: 9 - i })) }); }
    }, [skin, screen]);
    await page.waitForFunction(() => /Stage/.test(stage.root.style.getPropertyValue('--st-display')), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(350);
    const items = await page.evaluate(() => {
      for (const a of document.getAnimations()) { try { a.finish(); } catch { a.currentTime = 0; a.pause(); } }
      document.querySelectorAll('canvas').forEach((c) => c.id !== 'scene' && (c.style.visibility = 'hidden'));
      const list = [], root = document.querySelector('.st');
      const skip = (n) => n.closest('.st-bg,[inert],:disabled,[aria-disabled=true],[data-away],[data-dead],.st-ava,.st-sr') || !n.checkVisibility?.({ opacityProperty: true, visibilityProperty: true });
      const clip = (n, r) => { let b = { l: Math.max(0, r.left), t: Math.max(0, r.top), r: Math.min(innerWidth, r.right), b: Math.min(innerHeight, r.bottom) }; for (let p = n; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p); if (o.overflow !== 'visible') { const q = p.getBoundingClientRect(); b = { l: Math.max(b.l, q.left), t: Math.max(b.t, q.top), r: Math.min(b.r, q.right), b: Math.min(b.b, q.bottom) }; } } return b; };
      const name = (n) => { const c = [...n.classList].find((x) => x.startsWith('st-') && x !== 'st-l' && x !== 'st-word' && x !== 'st-pic'); return (c ? '.' + c : n.tagName.toLowerCase()); };
      const path = (n) => { const p = []; for (let q = n; q && q !== root && p.length < 4; q = q.parentElement) p.unshift(name(q)); return p.join('>'); };
      const add = (n, r, text, icon) => { const b = clip(n, r); if (b.r - b.l < Math.max(3, r.width * 0.6) || b.b - b.t < r.height * 0.7) return; const cs = getComputedStyle(n); list.push({ box: [b.l, b.t, b.r - b.l, b.b - b.t], text, icon, path: path(n), px: parseFloat(cs.fontSize), bold: +cs.fontWeight >= 700 }); };
      const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) { const t = walk.currentNode, n = t.parentElement; if (!t.data.trim() || n.closest('svg') || skip(n)) continue; const g = document.createRange(); g.selectNodeContents(t); const r = [...g.getClientRects()].sort((a, b) => b.width - a.width)[0]; if (r) add(n, r, t.data.trim().slice(0, 24), false); }
      for (const v of root.querySelectorAll('svg')) { const n = v.parentElement; if (skip(n) || !/currentColor/.test(v.outerHTML)) continue; add(n, v.getBoundingClientRect(), 'icon', true); }
      return list;
    });
    const grab = async () => sharp(await page.screenshot({ type: 'png' })).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const A = await grab();
    await page.addStyleTag({ content: '.st *{color:transparent!important;-webkit-text-fill-color:transparent!important;caret-color:transparent!important}.st .st-l{background-image:none!important}' }).then((h) => h.evaluate((n) => (n.id = 'hide')));
    const B = await grab();
    await page.evaluate(() => document.getElementById('hide').remove());
    const w = A.info.width;
    for (const it of items) {
      const [x0, y0] = [Math.floor(it.box[0] * S), Math.floor(it.box[1] * S)], [bw, bh] = [Math.floor(it.box[2] * S), Math.floor(it.box[3] * S)];
      const d = new Float32Array(bw * bh); let max = 0;
      for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { const p = ((y0 + y) * w + x0 + x) * 3; const v = Math.abs(A.data[p] - B.data[p]) + Math.abs(A.data[p + 1] - B.data[p + 1]) + Math.abs(A.data[p + 2] - B.data[p + 2]); d[y * bw + x] = v; if (v > max) max = v; }
      if (max < 12) { all.push({ skin, screen, ...it, c: 1, note: 'invisible or covered' }); continue; }
      const ink = [0, 0, 0, 0], ground = [0, 0, 0, 0];
      const step = Math.max(1, Math.floor(Math.sqrt((bw * bh) / 2500)));
      for (let y = 0; y < bh; y += step) for (let x = 0; x < bw; x += step) {
        const v = d[y * bw + x], p = ((y0 + y) * w + x0 + x) * 3;
        if (v > max * 0.82) { ink[3]++; for (let k = 0; k < 3; k++) ink[k] += A.data[p + k]; }
        else if (v < max * 0.12) {
          let near = false;
          for (let j = -4; j <= 4 && !near; j++) for (let i = -4; i <= 4; i++) { const X = x + i, Y = y + j; if (X >= 0 && Y >= 0 && X < bw && Y < bh && d[Y * bw + X] > max * 0.6) { near = true; break; } }
          if (near) { ground[3]++; for (let k = 0; k < 3; k++) ground[k] += A.data[p + k]; }
        }
      }
      if (!ground[3]) continue;
      const a = ink.slice(0, 3).map((v) => v / ink[3]), b = ground.slice(0, 3).map((v) => v / ground[3]);
      all.push({ skin, screen, ...it, c: ratio(a, b), ink: hex(a), ground: hex(b) });
    }
  }
  await page.close(); } }));
  await ctx.close();
}, { seconds: +(process.env.SECONDS_MAX || 110), label: 'stage-contrast' }).catch((e) => console.log(e.message));
const need = (x) => (x.icon || x.px >= 24 || (x.bold && x.px >= 18.5) ? 3 : 4.5);
const low = all.filter((x) => x.c < Math.min(need(x), +limit) || (+limit > 3 && x.c < need(x)));
const seen = new Map();
for (const x of low.sort((a, b) => a.c - b.c)) { const k = x.skin + ' ' + x.path + ' ' + x.ink + x.ground; if (!seen.has(k)) seen.set(k, x); }
console.log(all.length + ' labels and icons measured, ' + low.length + ' below ' + (+limit > 3 ? 'their WCAG limit' : limit));
for (const x of [...seen.values()].slice(0, +(process.env.TOP || 60))) console.log(x.c.toFixed(2).padStart(5), x.skin.padEnd(9), x.screen.padEnd(10), x.path.slice(-62).padEnd(62), (x.ink ?? '') + ' on ' + (x.ground ?? x.note), Math.round(x.px) + 'px', JSON.stringify(x.text));
console.log('screens done:', [...new Set(all.map((x) => x.skin + ' ' + x.screen))].length);
writeFileSync(W + '/contrast-' + skins.replace(/,/g, '-').slice(0, 40) + '-' + size + (process.env.TAG || '') + '.json', JSON.stringify(all));
process.exit(0);
