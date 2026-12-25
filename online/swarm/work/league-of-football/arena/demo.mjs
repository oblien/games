// node demo.mjs shots.mjs [names]  renders scenes of the real view without network
import { build } from '/home/games/node_modules/esbuild/lib/main.js';
import { readFileSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { withBrowser } from '/home/games/online/testkit/browser.mjs';
const W = import.meta.dirname, G = '/home/games/online/games/league-of-football', LIB = '/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/league-of-football/assets/';
const { SCENES } = await import(process.argv[2] ?? './shots.mjs'), only = process.argv[3]?.split(',') ?? null, out = process.env.OUT ?? W + '/out'; mkdirSync(out, { recursive: true });
const r = await build({ entryPoints: [W + '/demo-entry.js'], bundle: true, write: false, format: 'iife', platform: 'browser', target: 'es2022', nodePaths: ['/home/games/node_modules'], define: { __FORMAT__: '"html"', __VARIANT__: '""' }, logLevel: 'error' });
const js = r.outputFiles[0].text, MAP = { 'heroes/kira.glb': 'hero_kira.glb', 'heroes/nova.glb': 'hero_nova.glb', 'heroes/zane.glb': 'hero_zane.glb', 'arena/turf.webp': 'turf_albedo_v30.webp', 'arena/turf_normal.webp': 'turf_normal_v30.webp', 'ui/poster_kira.jpg': 'poster_kira.jpg' };
const file = (p) => { const own = G + '/art/export/' + p; return existsSync(own) ? own : MAP[p] ? LIB + MAP[p] : null; };
const t0 = Date.now(), log = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ...a);
await withBrowser(async (browser) => {
  log('browser');
  const groups = new Map(); for (const [name, s] of Object.entries(SCENES)) if (!only || only.some((o) => name.includes(o))) { const k = s.view ?? 'desktop'; groups.set(k, [...(groups.get(k) ?? []), [name, s]]); }
  for (const [kind, list] of groups) {
    const V = { desktop: [1280, 720, false], phone: [390, 844, true], landscape: [844, 390, true] }[kind];
    const page = await browser.newPage({ viewport: { width: V[0], height: V[1] }, deviceScaleFactor: V[2] ? 1.6 : 1, isMobile: V[2], hasTouch: V[2] });
    page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) log('console', m.text().slice(0, 900)); }); page.on('pageerror', (e) => log('PAGE ERROR', e.stack?.slice(0, 900)));
    await page.route('**/*', (route) => { const p = new URL(route.request().url()).pathname; if (p === '/') return route.fulfill({ contentType: 'text/html', body: '<!doctype html><html><body style="margin:0;background:#000;height:100vh;overflow:hidden"><script>window.__QA__=true</script><script src="/demo.js"></script></body></html>' }); if (p === '/demo.js') return route.fulfill({ contentType: 'text/javascript', body: js }); const f = p.startsWith('/assets/') ? file(p.slice(8)) : null; return f ? route.fulfill({ body: readFileSync(f) }) : route.fulfill({ status: 404, body: '' }); });
    await page.goto('http://demo.test/'); await page.evaluate(() => window.boot()); log(kind, 'loaded');
    for (const [name, s] of list) {
      const r = await page.evaluate(async ({ s, src }) => { if (s.quality) view.world.quality.set(s.quality); if (s.show) view.show(s.show); else view.show('match'); if (s.options) view.options(s.options); scene(s.frame ?? {}); const each = src.each ? eval(src.each) : null; step(s.settle ?? 1.5, 1 / 20, each); for (const e of s.events ?? []) view.event(...e); if (s.after) step(s.after, 1 / 30, each); return shoot(0.86, s.cam ?? null); }, { s: { ...s, each: undefined }, src: { each: s.each?.toString() } });
      writeFileSync(out + '/' + name + '.jpg', Buffer.from(r.url.split(',')[1], 'base64')); log(name, r.w + 'x' + r.h, 'calls ' + r.calls, 'tris ' + r.tris, 'programs ' + r.programs, 'cam ' + r.cam);
    }
    await page.close();
  }
}, { seconds: +(process.env.SECONDS ?? 110), label: 'lof arena demo' });
