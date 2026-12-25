// node shots.mjs <phone|desktop> <states, comma separated> <sizes, comma separated> [--mode heist]
import { openLab } from '/home/games/online/testkit/lab.mjs';
import { createRequire } from 'node:module';
const sharp = createRequire('/home/games/online/')('sharp');
const [device, stateList, sizeList] = process.argv.slice(2), opt = (n, o) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : o; };
const G = '/home/games/online/games/archery', out = '/tmp/claude-0/s/473610495019/scratchpad/work/archery/ui/', mode = opt('mode', 'heist'), tag = opt('tag', device);
const SIZE = { desktop: [960, 540], wide: [1280, 720], landscape: [780, 390], phone: [390, 780], small: [320, 568] };
const lab = await openLab({ game: G + '/dist-ui', players: 1, view: [device === 'desktop' ? 'desktop' : 'phone'], draw: 'first', seconds: 110, label: 'archery ui' });
const pics = {}, log = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ...a), t0 = Date.now();
try {
  const [me] = lab.players, page = me.page;
  await me.until(() => window.__qa?.state?.ready && !!window.__qa.state.me && window.__qa.ui.screen !== 'loading');
  log('ready', await me.eval(() => __qa.ui.screen));
  const shoot = async (state) => {
    for (const s of sizeList.split(',')) {
      await page.setViewportSize({ width: SIZE[s][0], height: SIZE[s][1] });
      await page.waitForTimeout(350);
      const file = out + tag + '-' + state + '-' + s + '.jpg';
      await me.shot(file);
      (pics[s] ??= []).push(file);
    }
    log(state);
  };
  const states = {
    title: async () => {},
    lobby: async () => { await me.click(/match options/i); await me.until(() => __qa.ui.screen === 'lobby'); },
    sheet: async () => { await me.eval(() => document.querySelector('.ar-what')?.click() ?? [...document.querySelectorAll('*')].length); await page.waitForTimeout(200); },
    play: async () => {
      await me.eval((m) => __net.act('option', { key: 'mode', value: m }), mode);
      await me.eval(() => __net.act('start'));
      await me.until(() => __qa.state.mode !== 'warmup' && __qa.ui.screen === 'play' && __qa.state.me?.alive);
      await me.eval((n) => { const w = __qa.world, a = w.archers[__qa.state.me.i]; for (let i = 0; i < n; i++) (w.made++, a.hats.push({ id: w.nextHat++, k: (i * 5 + 1) % 24, o: (a.slot + 1) % w.archers.length })); a.ult = 100; }, 4);
      await page.waitForTimeout(2600);
    },
    hit: async () => {
      await me.eval(() => { const w = __qa.world, i = __qa.state.me.i, foe = w.archers.find((a) => a.team !== w.archers[i].team); w.events.push(['hit', { i, by: foe.slot, d: 34, h: 0, hp: 66, k: 'arrow', a: 0, ox: 0, oy: 1, oz: 0 }], ['decree', { k: 'heads', on: 1 }], ['pop', { i: foe.slot, by: i, n: 3, left: 0, why: 'tower' }], ['hit', { i: foe.slot, by: i, d: 72, h: 1, hp: 28, k: 'arrow', a: 0, ox: 0, oy: 1, oz: 0 }], ['splat', { i, by: foe.slot, x: 0, y: 0, z: 0 }]); });
      await page.waitForTimeout(260);
    },
    defeated: async () => {
      await me.eval(() => { const w = __qa.world, i = __qa.state.me.i, a = w.archers[i], foe = w.archers.find((x) => x.team !== a.team); a.alive = false; a.hp = 0; a.respawnAt = w.time + 60000; w.events.push(['defeat', { i, by: foe.slot, how: 'arrow', h: 1, n: 4, dbl: 0, dist: 12, back: 30 }]); });
      await me.until(() => !__qa.state.me.alive);
      await page.waitForTimeout(1500);
    },
    heckler: async () => {
      await me.eval(() => { const w = __qa.world, i = __qa.state.me.i, a = w.archers[i]; a.alive = false; a.out = true; a.respawnAt = Infinity; w.events.push(['sit', { i, on: 1 }]); });
      await me.until(() => __qa.state.me.out);
      await page.waitForTimeout(900);
    },
    board: async () => { await me.eval(() => __ui.hud.board(true)); await page.waitForTimeout(400); },
    results: async () => {
      await me.eval(() => { __ui.hud.board(false); __qa.world.m.ends = __qa.world.time + 300; });
      await me.until(() => __qa.ui.screen === 'results');
      await page.waitForTimeout(3200);
    },
  };
  for (const s of stateList.split(',')) { await states[s](); await shoot(s); }
  // Everything a finger needs is inside the picture, not covered, at least 44 px, and no text is smaller than 13 px on a phone.
  console.log(JSON.stringify(await me.eval(() => ({ stats: __qa.view.stats(), insets: ['--it', '--ir', '--ib', '--il', '--p'].map((k) => __qa.ui.stage.root.style.getPropertyValue(k)), form: __qa.ui.stage.root.dataset.form, hand: document.querySelector('.ar-hud').dataset.hand }))));
  lab.assertClean();
  log('clean');
} catch (e) { console.log('ERROR', e.message.slice(0, 1500)); process.exitCode = 1; } finally { await lab.close(); }
for (const s in pics) {
  const [w, h] = SIZE[s], cols = Math.max(1, Math.min(pics[s].length, Math.floor(1950 / w))), rows = Math.ceil(pics[s].length / cols);
  const parts = await Promise.all(pics[s].map(async (f, i) => ({ input: await sharp(f).resize(w, h).toBuffer(), left: (i % cols) * (w + 6), top: Math.floor(i / cols) * (h + 6) })));
  await sharp({ create: { width: cols * (w + 6), height: rows * (h + 6), channels: 3, background: '#f0f' } }).composite(parts).jpeg({ quality: 88 }).toFile(out + 'sheet-' + tag + '-' + s + '.jpg');
  console.log(out + 'sheet-' + tag + '-' + s + '.jpg');
}
