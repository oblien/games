import { withChrome, open } from './bench.mjs';
const before = `window.EV=[];for(const n of ['pointermove','mousemove','pointerdown','mousedown','pointerup','pointercancel','lostpointercapture','gotpointercapture','touchstart','touchend','blur','focusin'])addEventListener(n,(e)=>EV.push([n,e.pointerType,e.pointerId,e.isPrimary,e.clientX|0,e.clientY|0,e.movementX,e.buttons]),true)`;
await withChrome(async (browser) => {
  let t = await open(browser, { touch: false, width: 1000, height: 600, scale: 1, setup: 'action' });
  await t.page.mouse.move(300, 300); await t.page.mouse.click(400, 300);
  await t.close();
  t = await open(browser, { touch: true, mobile: false, width: 1000, height: 600, scale: 1, setup: 'action', before });
  await t.frames(5);
  console.log('hybrid', JSON.stringify(await t.ev(() => ({ ev: window.EV, log: T.log, dev: T.input.device }))));
  await t.close();
  t = await open(browser, { width: 844, height: 390, insets: { top: 64, left: 44, right: 44, bottom: 21 }, setup: 'shooter', before });
  const [x, y] = await t.spot('shoot');
  await t.down(1, 190, 280); await t.move([1, 235, 235]);
  console.log('after move', JSON.stringify((await t.state()).last.move));
  await t.down(2, x, y);
  console.log('after 2nd', JSON.stringify((await t.state()).last.move));
  console.log(JSON.stringify(await t.ev(() => window.EV)));
  await t.close();
});
