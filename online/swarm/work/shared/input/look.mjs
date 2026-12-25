import { withBrowser, open, picture } from './bench.mjs';
import { wait } from './check.mjs';
const want = process.argv.slice(2);
const land = { width: 844, height: 390, insets: { top: 64, left: 44, right: 44, bottom: 21 } };
const port = { width: 390, height: 844, insets: { top: 64, left: 0, right: 0, bottom: 34 } };
const scenes = {
  shooter: [{ ...land, setup: 'shooter', bg: 'archery.jpg' }, async (t) => {
    const [x, y] = await t.spot('shoot');
    await t.ev(() => { T.input.setButton('shoot', { charge: 0.7 }); T.input.setButton('jump', { cooldown: [3.4, 6] }); T.input.setButton('ult', { count: 2 }); });
    await t.down(1, 140, 250); await t.move([1, 172, 205]); await t.down(2, x, y);
  }],
  moba: [{ ...land, setup: 'moba', bg: 'league-of-football.jpg' }, async (t) => {
    const [x, y] = await t.spot('w');
    await t.ev(() => { T.input.setButton('q', { cooldown: [5.2, 8] }); T.input.setButton('e', { disabled: true }); });
    await t.down(1, 160, 300); await t.move([1, 120, 290]); await t.down(2, x, y); await t.move([2, x - 30, y - 34]);
  }],
  cancel: [{ ...land, setup: 'moba', bg: 'posljednji-junak-3d.jpg' }, async (t) => {
    const [x, y] = await t.spot('r'); await t.down(2, x, y); await t.move([2, x - 50, y - 34]); await t.move([2, x - 4, y - 3]);
  }],
  action: [{ ...port, setup: 'action', bg: 'rainbow-mower.jpg' }, async (t) => { await t.down(1, 110, 690); await t.move([1, 140, 640]); }],
  full: [{ ...land, setup: 'full', bg: 'store-clerk.jpg' }, async () => {}],
  small: [{ width: 320, height: 568, insets: { top: 60, left: 0, right: 0, bottom: 0 }, setup: 'shooter', bg: 'claudecraft-arena.jpg' }, async (t) => { const [x, y] = await t.spot('zoom'); await t.down(1, x, y); await t.up(1); await t.down(2, 80, 470); await t.move([2, 100, 440]); }],
  tiny: [{ width: 568, height: 320, insets: { top: 60, left: 0, right: 0, bottom: 0 }, setup: 'moba', bg: 'bicycle-kicks.jpg' }, async () => {}],
  twin: [{ ...land, setup: 'twin', bg: 'posljednji-junak-3d.jpg' }, async (t) => { await t.down(1, 160, 290); await t.move([1, 160, 262]); await t.down(2, 740, 300); await t.move([2, 700, 280]); }],
  drive: [{ ...land, setup: 'drive', bg: 'tramontane.jpg' }, async (t) => { const [x, y] = await t.spot('gas'); await t.down(1, x, y); }],
  thumb: [{ ...port, setup: 'thumb', bg: 'rainbow-mower.jpg' }, async (t) => { await t.down(1, 200, 560); await t.move([1, 235, 545]); }],
  strategy: [{ ...port, setup: 'strategy', bg: 'odbrana-3d.jpg' }, async () => {}],
};
await withBrowser(async (browser) => {
  for (const [name, [o, play]] of Object.entries(scenes)) {
    if (want.length && !want.includes(name)) continue;
    const t = await open(browser, { ...o, picture: await picture(o.bg) });
    await play(t);
    await wait(350);
    await t.shot('v-' + name);
    if (t.errors.length) console.log(name, 'errors', t.errors);
    await t.close();
  }
}, { seconds: 58 });
