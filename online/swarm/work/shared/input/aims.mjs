import { withBrowser, open, picture, bundle } from './bench.mjs';
import { wait } from './check.mjs';
const code = await bundle('/tmp/claude-0/s/473610495019/scratchpad/work/shared/input/skins.js');
const bg = { glass: 'too-close.jpg', comic: 'rainbow-mower.jpg', parchment: 'posljednji-junak-3d.jpg', arcade: 'league-of-football.jpg', soft: 'store-clerk.jpg', neon: 'minus-34.jpg' };
await withBrowser(async (browser) => {
  for (const [i, skin] of Object.keys(bg).entries()) {
    const t = await open(browser, { width: 700, height: 340, scale: 2, extra: { skin }, picture: await picture(bg[skin], 1400), code });
    const [x, y] = await t.spot('ult');
    await t.down(2, x, y); await t.move([2, x - 40, y - 34]);
    if (i % 2) await t.move([2, x - 3, y - 2]);
    await t.down(1, 105, 262); await t.move([1, 82, 240]);
    await wait(400);
    await t.shot('a-' + skin);
    if (t.errors.length) console.log(skin, t.errors.slice(0, 3));
    await t.close();
  }
}, { seconds: 58 });
