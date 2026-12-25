import { withChrome as withBrowser, open } from './bench.mjs';
import { checker, wait } from './check.mjs';
const c = checker('lock');
const pc = { touch: false, width: 1000, height: 600, scale: 1, setup: 'shooter' };
await withBrowser(async (browser) => {
  // ---- granted
  let t = await open(browser, { ...pc, mode: 'html' });
  const m = t.page.mouse;
  await m.move(400, 300);
  await m.down(); await wait(120);
  let s = await t.state();
  c.ok(await t.ev(() => T.input.locked), 'the first click captures the mouse');
  c.ok(!s.count['pressed:shoot'] && !s.last.down.length && !s.count.tap, 'and is not a shot', s.count);
  await m.up();
  await m.move(440, 290);
  s = await t.state();
  c.near(s.sums.px, 40, 0.1, 'movement turns: x'); c.near(s.sums.dy, -10 * 0.0022, 1e-4, 'movement turns: y');
  c.ok(s.last.pointer.nx === 0 && s.last.pointer.ny === 0, 'the pointer rests in the centre', s.last.pointer);
  c.ok(s.log.some((e) => e[0] === 'lock' && e[1] === true), 'lock event', s.log);
  // The menu opens: the mouse is free again, nothing stays pressed.
  await t.ev(() => T.input.enabled(false)); await wait(120);
  c.ok(!(await t.ev(() => T.input.locked)) && !(await t.ev(() => !!document.pointerLockElement)), 'enabled(false) frees the mouse');
  s = await t.state();
  c.ok(s.log.filter((e) => e[0] === 'lock').at(-1)[1] === false, 'and says so', s.log);
  c.eq(t.errors, [], 'no errors with a lock');
  await t.close();

  // ---- refused by the sandbox
  t = await open(browser, { ...pc, lock: false });
  const n = t.page.mouse;
  await n.move(400, 300);
  await n.down(); await wait(120);
  s = await t.state();
  c.ok(!s.count['pressed:shoot'], 'refused: the first click still is not a shot', s.count);
  await n.move(430, 300); s = await t.state();
  c.near(s.sums.px, 30, 0.1, 'refused: the same drag already turns the camera');
  await n.up();
  c.ok(s.log.some((e) => e[0] === 'lock' && e[1] === false && e[2].refused), 'refused: lock event tells the game', s.log);
  await t.reset();
  await n.down(); await n.move(460, 320); s = await t.state();
  c.ok(s.last.down.includes('shoot') && s.sums.px === 30, 'refused: dragging shoots and turns', s);
  await n.up(); s = await t.state();
  c.ok(s.count['released:shoot'] === 1 && !s.last.down.length, 'refused: release', s.count);
  c.ok(t.errors.filter((e) => /pointer lock/i.test(e)).length <= 2 && t.errors.every((e) => /pointer lock/i.test(e)), 'refused: asked only once, no uncaught rejection', t.errors);
  await t.close();

  // ---- touch controls on a hybrid laptop: hidden, shown by a finger, hidden by the keyboard and by the mouse
  t = await open(browser, { ...pc, touch: true, mobile: false, setup: 'action', before: "window.C0=matchMedia('(pointer: coarse)').matches;window.EV=[];for(const n of ['pointermove','mousemove','pointerdown','mousedown','blur','keydown'])addEventListener(n,(e)=>EV.push([n,e.pointerType,e.clientX|0,e.clientY|0,e.movementX,e.buttons]),true)" });
  s = await t.state();
  const coarse = await t.ev(() => matchMedia('(pointer: coarse)').matches);
  if (s.on !== coarse) console.log(JSON.stringify(await t.ev(() => ({ ev: window.EV, c0: window.C0, log: T.log, dev: T.input.device, cls: T.hud.firstElementChild.className }))), s.on, s.device);
  c.ok(s.on === coarse, 'hybrid: follows the primary pointer at the start', [s.on, coarse]);
  await t.page.mouse.move(100, 100); await t.page.mouse.move(180, 180); s = await t.state();
  c.ok(!s.on && s.device === 'keyboard', 'hybrid: mouse hides the controls', s.device);
  await t.down(1, 500, 200); await t.up(1); s = await t.state();
  c.ok(s.on && s.device === 'touch' && !s.count['pressed:fire'], 'hybrid: a finger shows them and does not click', s);
  await wait(900);
  s = await t.state();
  c.ok(s.on && !s.count['pressed:fire'], 'hybrid: late compatibility mouse events change nothing', s.count);
  await t.page.keyboard.press('w'); s = await t.state();
  c.ok(!s.on, 'hybrid: a key hides them again');
  c.eq(t.errors, [], 'no errors on a hybrid');

  // ---- dispose
  const left = await t.ev(() => { T.stopped = true; T.input.dispose(); T.input.dispose(); return [T.hud.children.length, T.hud.getAttribute('style'), JSON.stringify(T.hud.dataset), T.canvas.style.touchAction]; });
  c.ok(left[0] === 0 && !/touch-/.test(left[1]) && left[2] === '{}' && left[3] === '', 'dispose removes everything', left);
  await t.reset(); await t.page.keyboard.press('Space'); await t.down(1, 500, 200); await t.up(1);
  c.ok((await t.ev(() => T.log.length)) === 0, 'a disposed layer is silent');
  await t.ev(() => { T.input = T.create(); T.input.on('press', (a) => T.log.push(['press', a])); });
  await t.page.keyboard.press('Space');
  c.ok((await t.ev(() => T.log.length)) === 1, 'and a new one works');
  await t.close();
}, { seconds: 58 });
c.done();
