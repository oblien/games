// Pictures of every screen of the interface in the four promised sizes, without WebGL, in one short browser run.
//
//   node art/tools/ui-shots.mjs                                all scenes, all sizes
//   node art/tools/ui-shots.mjs --scenes title,draft --sizes phone,small --out before
//   node art/tools/ui-shots.mjs --check                        also reports overlaps, cut texts and small buttons
//
// Pictures go to $CCA_SHOTS or art/tools/.shots. One contact sheet per size. Written with the testkit of this repository.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from '../../../../shared/build.mjs';
import { withBrowser } from '../../../../testkit/browser.mjs';

const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../..'), args = process.argv.slice(2), flag = (name, or) => (args.includes('--' + name) ? args[args.indexOf('--' + name) + 1] ?? true : or);
const out = join(process.env.CCA_SHOTS ?? join(dir, 'art/tools/.shots'), String(flag('out', 'ui')));
const SIZES = { wide: [1280, 720, 70, false], phone: [390, 780, 64, true], landscape: [780, 390, 56, true], small: [320, 568, 64, true], tablet: [820, 1100, 70, true], big: [1920, 1080, 70, false] };
/** Each scene is JS that runs in the page. d = __demo. It ends in a frozen moment. */
const SCENES = {
  loading: 'd.loadTo(.55)',
  title: 'd.loadDone(); d.screen("title")',
  lobby: 'd.screen("lobby")',
  ability: 'd.ui.debug.menus.draw(); document.querySelectorAll(".al")[2]?.click()',
  countdown: 'd.screen("countdown"); d.run(.6)',
  fight: 'd.calm(); d.screen("play"); d.session.lock(1); d.fire("mark",{by:2,to:1,mark:"venom",ms:6000}); d.fire("cast",{by:3,to:0,what:"mage.big",ms:3000}); d.run(.5); d.fire("hit",{by:0,to:1,what:"warrior.smash",amount:142,how:"heavy"}); d.fire("hit",{by:0,to:1,what:"warrior.strike",amount:41,how:"plain"}); d.fire("say",{by:2,line:"smash"}); d.fire("fall",{to:5,by:2,help:0,what:"rogue.smash"}); d.run(.25)',
  combo: 'd.fire("mark",{by:2,to:1,mark:"frozen",ms:6000}); d.run(.2); d.fire("pop",{by:0,to:1,mark:"frozen",owner:2,how:"friend",amount:190}); d.fire("hit",{by:0,to:1,what:"warrior.smash",amount:90,how:"heavy"}); d.run(.2)',
  hush: 'd.run(2); d.session.lock(1); d.place?.(1,3,0); d.place?.(0,0,0); d.fire("cast",{by:1,to:0,what:"shaman.big",ms:2200}); d.run(.7); d.fire("hush",{by:0,to:3,ok:1}); d.run(.2)',
  stunned: 'd.run(2); d.fire("cc",{by:1,to:0,kind:"stun",ms:2500}); d.frame.me.hype=100; d.frame.me.hp=.22; d.run(.3)',
  chicken: 'd.run(2); d.frame.me.form="chicken"; d.frame.me.act="none"; d.fire("stage",{kind:"burn",x:0,z:0,yaw:0,ms:0}); d.run(.3)',
  draft: 'd.screen("draft"); d.run(.5)',
  picked: 'd.session.act("boon",{id:"bowling"}); d.run(.5)',
  results: 'd.screen("results"); d.run(.2)',
  rematch: 'd.session.act("rematch"); d.run(.1)',
  how: 'd.screen("lobby"); d.ui.debug.menus.open("how")',
  hats: 'd.ui.debug.menus.open("hats")',
  settings: 'd.ui.debug.menus.open("settings")',
  rules: 'd.ui.debug.menus.open("rules")',
  ...JSON.parse(process.env.CCA_SCENES ?? '{}'),
};
const pick = (list, all) => (list === true || !list ? all : String(list).split(','));
const sizes = pick(flag('sizes'), ['wide', 'phone', 'landscape', 'small']), wanted = pick(flag('scenes'), Object.keys(SCENES)), check = args.includes('--check');

/** Runs in the page: what overlaps, is cut or too small to hit. */
function inspect() {
  const found = [], seen = (n) => {
    for (let p = n; p && p !== document.body; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.display === 'none' || s.visibility === 'hidden' || s.opacity === '0') return false;
    }
    return true;
  };
  const name = (n) => '.' + [...n.classList].join('.') + (n.dataset.b ? '[' + n.dataset.b + ']' : '') + ' "' + (n.getAttribute('aria-label') ?? n.textContent).trim().slice(0, 24) + '"', W = innerWidth, H = innerHeight;
  const clip = (n) => {
    let r = n.getBoundingClientRect(), box = { l: r.left, t: r.top, r: r.right, b: r.bottom };
    for (let p = n.parentElement; p; p = p.parentElement) if (/auto|scroll|hidden/.test(getComputedStyle(p).overflowY)) {
      const q = p.getBoundingClientRect();
      box = { l: Math.max(box.l, q.left), t: Math.max(box.t, q.top), r: Math.min(box.r, q.right), b: Math.min(box.b, q.bottom) };
    }
    return box;
  };
  const top = document.querySelector('.sh-w') ?? document.querySelector('.df:not([data-out])') ?? document, live = [...top.querySelectorAll('button,input')].filter(seen).map((n) => ({ n, b: clip(n) })).filter(({ b }) => b.r - b.l > 2 && b.b - b.t > 2);
  for (const { n, b } of live) {
    const w = b.r - b.l, h = b.b - b.t, full = n.getBoundingClientRect(), whole = Math.abs(full.width - w) < 2 && Math.abs(full.height - h) < 2;
    if (whole && (w < 43 || h < 43) && w * h < 1900) found.push('small ' + w.toFixed(0) + 'x' + h.toFixed(0) + ' ' + name(n));
    if (full.left < -1 || full.right > W + 1 || (whole && (b.t < -1 || b.b > H + 1))) found.push('outside ' + name(n));
  }
  for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
    const a = live[i], c = live[j], w = Math.min(a.b.r, c.b.r) - Math.max(a.b.l, c.b.l), h = Math.min(a.b.b, c.b.b) - Math.max(a.b.t, c.b.t);
    if (w > 3 && h > 3 && !a.n.contains(c.n) && !c.n.contains(a.n)) {
      const round = a.n.closest('.abar') && c.n.closest('.abar'), dist = Math.hypot((a.b.l + a.b.r - c.b.l - c.b.r) / 2, (a.b.t + a.b.b - c.b.t - c.b.b) / 2);
      if (!round || dist < (a.b.r - a.b.l + c.b.r - c.b.l) / 2) found.push('overlap ' + name(a.n) + ' x ' + name(c.n));
    }
  }
  for (const n of top.querySelectorAll('.bt span, h1, h2, .bn-t, .ru-t b, .lb-s, .sr bdi, .op-v span, .cd-t b, .ht span')) if (seen(n)) {
    const r = n.getBoundingClientRect(), p = n.closest('.bt, .cd, .op-v') ?? n.parentElement, q = p.getBoundingClientRect();
    if (n.scrollWidth > n.clientWidth + 2 && getComputedStyle(n).overflowX === 'hidden') found.push('shortened ' + name(n));
    if (r.right > W + 1 || r.left < -1) found.push('cut ' + name(n));
    else if (p.matches('.bt, .cd, .op-v') && (r.right > q.right + 1 || r.left < q.left - 1)) found.push('text leaves its button ' + name(n));
  }
  return [...new Set(found)];
}

const home = join(dir, 'dist-preview', 'ui-flat');
mkdirSync(home, { recursive: true });
mkdirSync(out, { recursive: true });
writeFileSync(join(home, 'onvo.json'), JSON.stringify({ game: 'claudecraft-preview', title: 'Preview', category: 'dev', description: 'Preview', online: true, guests: true, capacity: 8 }));
await build({ dir: home, format: 'html', entry: join(dir, 'src/dev/ui.js'), css: join(dir, 'src/style.css'), files: { 'assets/ui/': join(dir, 'art/export/ui') }, quiet: true });
const site = [join(home, 'dist/site'), join(home, 'dist')].find((p) => existsSync(join(p, 'index.html')));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json' };

const pictures = {}, problems = [];
await withBrowser(
  async (browser) => {
    for (const size of sizes) {
      const [width, height, bar, touch] = SIZES[size], context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1 }), page = await context.newPage();
      page.on('pageerror', (e) => problems.push(size + ' error: ' + e.message + ' ' + (e.stack ?? '').split('\n')[1]?.trim()));
      page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/willReadFrequently/.test(m.text()) && problems.push(size + ' ' + m.type() + ': ' + m.text().slice(0, 300)));
      await page.route('http://ui.test/**', (route) => {
        const path = new URL(route.request().url()).pathname, file = join(site, path === '/' ? 'index.html' : decodeURIComponent(path));
        if (!file.startsWith(site) || !existsSync(file)) return route.fulfill({ status: 404, body: '' });
        let body = readFileSync(file);
        if (path === '/') {
          // Stands in for the ONVO player: insets, its bar, no storage.
          const boot = '<script>window.__FLAT__={};addEventListener("DOMContentLoaded",()=>{const root=document.createElement("div");document.body.append(root);const m=(window.OnvoGame?.mount??window.mount)(root,{storage:null,openRoom(){window.__opened=(window.__opened||0)+1}});m.viewport({width:innerWidth,height:innerHeight,insets:{top:' + bar + ',right:0,bottom:0,left:0}});const b=document.createElement("div");b.style.cssText="position:fixed;z-index:99;left:50%;top:8px;transform:translateX(-50%);height:' + (bar - 16) + 'px;width:210px;border-radius:14px;background:rgb(12 16 22/.8);pointer-events:none";document.body.append(b)})</script>';
          body = String(body).replace('</body>', boot + '</body>');
        }
        return route.fulfill({ status: 200, contentType: TYPES[extname(file)] ?? 'application/octet-stream', body });
      });
      await page.goto('http://ui.test/');
      await page.waitForFunction(() => window.__demo && document.querySelector('.st')?.dataset.hasicons !== undefined && document.fonts.check('16px Rubik'), null, { timeout: 30000 }).catch(() => problems.push(size + ' never became ready'));
      for (const scene of ['loading', ...Object.keys(SCENES)].filter((s, i, a) => a.indexOf(s) === i)) {
        // Scenes build on each other, so the ones nobody wants are still run.
        await page.evaluate('(async()=>{const d=__demo;document.querySelectorAll(".sh-w").length&&d.ui.debug.menus.open(null);' + SCENES[scene] + '})()').catch((e) => problems.push(size + ' ' + scene + ': ' + e.message.split('\n')[0]));
        if (!wanted.includes(scene)) continue;
        await page.waitForTimeout(scene === 'title' ? 1500 : ['lobby', 'results', 'how', 'countdown', 'draft'].includes(scene) ? 620 : 140);
        // Everything stands still while the picture is taken: endless glows cost seconds on a computer without a GPU.
        await page.evaluate(() => (__demo.hold(true), (window.__still = document.getAnimations().filter((a) => a.playState === 'running')).forEach((a) => a.pause())));
        const path = join(out, size + '-' + scene + '.jpg');
        // One slow picture on a busy computer must not cost the others.
        if (await page.screenshot({ path, type: 'jpeg', quality: 90, timeout: 25000 }).then(() => true, () => false)) (pictures[size] ??= []).push([scene, path]);
        else problems.push(size + ' ' + scene + ': no picture in time');
        if (check) for (const line of await page.evaluate(inspect)) problems.push(size + ' ' + scene + ': ' + line);
        await page.evaluate(() => (__still.forEach((a) => a.play()), __demo.hold(false)));
      }
      await context.close();
    }
  },
  { seconds: Number(flag('seconds', 200)), label: 'claudecraft-arena ui' },
);

// Contact sheets
const { default: sharp } = await import('sharp');
for (const [size, list] of Object.entries(pictures)) {
  const [w, h] = SIZES[size], across = w > h ? 2 : Math.min(5, list.length), k = w > h ? Math.min(1, 800 / w) : Math.min(1, 390 / w), cw = Math.round(w * k), ch = Math.round(h * k), per = across * (w > h ? 4 : 2);
  for (let page = 0; page * per < list.length; page++) {
    const part = list.slice(page * per, (page + 1) * per), rows = Math.ceil(part.length / across);
    const layers = await Promise.all(part.map(async ([, path], i) => ({ input: await sharp(path).resize(cw, ch).toBuffer(), left: (i % across) * (cw + 8), top: Math.floor(i / across) * (ch + 8) })));
    const file = join(out, 'sheet-' + size + (page ? '-' + (page + 1) : '') + '.jpg');
    await sharp({ create: { width: across * (cw + 8), height: rows * (ch + 8), channels: 3, background: '#ff00ff' } }).composite(layers).jpeg({ quality: 88 }).toFile(file);
    console.log(file + '  ' + part.map(([name]) => name).join(' '));
  }
}
console.log(problems.length ? [...new Set(problems)].slice(0, 80).join('\n') : 'no problems');
