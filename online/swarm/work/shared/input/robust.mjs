// What goes wrong on real devices: lost fingers, a lying isPrimary, hidden tabs, near misses, broken listeners.
import { withBrowser, open } from './bench.mjs';
import { checker, wait } from './check.mjs';
const c = checker('robust');
const land = { width: 844, height: 390, scale: 1, insets: { top: 56, left: 0, right: 0, bottom: 21 } };
const fake = (t, type, o) => t.ev(([type, o]) => (type === 'pointerdown' ? T.canvas : window).dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, cancelable: true, pointerType: 'touch', button: 0, buttons: 1, ...o })), [type, o]);
await withBrowser(async (browser) => {
  let t = await open(browser, { ...land, setup: 'action', mode: 'html' });
  let s;
  // ---- a finger that the browser lost
  await fake(t, 'pointerdown', { pointerId: 77, isPrimary: false, clientX: 150, clientY: 260 });
  await fake(t, 'pointermove', { pointerId: 77, isPrimary: false, clientX: 150, clientY: 210 });
  s = await t.state();
  c.ok(s.last.move.mag === 1, 'set-up: a ghost finger pushes the stick', s.last.move);
  await t.down(1, 600, 150);
  s = await t.state();
  c.ok(s.last.move.mag === 0, 'the next real touch frees a stick held by a lost finger', s.last.move);
  await t.up(1);
  // ---- a browser that calls the second finger primary
  await t.down(1, 150, 260); await t.move([1, 150, 215]);
  await fake(t, 'pointerdown', { pointerId: 78, isPrimary: true, clientX: 600, clientY: 150 });
  s = await t.state();
  c.ok(s.last.move.mag === 1, 'a wrong isPrimary does not let go of the stick', s.last.move);
  await fake(t, 'pointerup', { pointerId: 78, isPrimary: true, clientX: 600, clientY: 150, buttons: 0 });
  // ---- iOS sends gesture events for any two fingers
  await t.down(1, 150, 260); await t.down(2, ...(await t.spot('jump')).slice(0, 2)); await t.reset();
  await t.ev(() => { for (const [type, scale] of [['gesturestart', 1], ['gesturechange', 1.6]]) { const e = new Event(type, { bubbles: true, cancelable: true, composed: true }); e.scale = scale; T.canvas.dispatchEvent(e); } });
  s = await t.state();
  c.ok(s.sums.zoom === 1, 'a thumb on the stick and one on a button are not a pinch', s.sums);
  await t.up(2);
  // ---- lost capture: another element takes the finger over
  await t.up(1); await t.ev(() => { T.ids = []; window.addEventListener('pointerdown', (e) => T.ids.push(e.pointerId), true); });
  await t.down(1, 150, 260); await t.move([1, 150, 215]);
  s = await t.state();
  c.ok(s.last.move.mag === 1, 'set-up: steering again');
  await t.ev(() => T.canvas.releasePointerCapture(T.ids.at(-1))); await t.move([1, 152, 214]);
  s = await t.state();
  c.ok(s.last.move.mag === 0 && !s.last.down.length, 'a lost capture lets go', s.last.move);
  await t.up(1);
  await t.down(1, 150, 260); await t.move([1, 150, 215]);
  // ---- hidden tab
  const [jx, jy, jd] = await t.spot('jump');
  await t.down(2, jx, jy);
  await t.frames(3); await t.reset();
  await t.ev(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  s = await t.state();
  c.ok(s.last.move.mag === 0 && !s.last.down.length && s.count['cancelled:jump'] === 1, 'a hidden tab lets go of everything', s);
  await t.ev(() => delete document.hidden);
  await t.up(1, 2);
  // ---- near misses
  await t.reset();
  await t.down(3, jx, jy + jd / 2 + 8); await t.up(3);
  s = await t.state();
  c.ok(s.count['pressed:jump'] === 1 && !s.count.tap, '8 px beside a button still presses it', s.count);
  await t.reset();
  const [dx, dy, dd] = await t.spot('swap');
  await t.down(4, dx, dy - dd / 2 - 18); await t.up(4);
  s = await t.state();
  c.ok(!s.count['pressed:swap'] && s.count.tap === 1, '18 px beside it belongs to the game', s.count);
  // ---- two fingers on one button
  await t.reset();
  await t.down(5, jx - 12, jy); await t.down(6, jx + 14, jy); await t.up(5);
  s = await t.state();
  c.ok(s.last.down.includes('jump') && s.count['pressed:jump'] === 1 && !s.count['released:jump'], 'two fingers on one button: held until the last one lifts', s.count);
  await t.up(6);
  s = await t.state();
  c.ok(s.count['released:jump'] === 1, 'then released once', s.count);
  // ---- a listener that throws
  await t.ev(() => { T.off = T.input.on('press', () => { throw new Error('boom'); }); });
  await t.reset();
  await t.down(7, jx, jy); await t.up(7);
  s = await t.state();
  c.ok(s.count['pressed:jump'] === 1 && s.count['released:jump'] === 1 && !s.last.down.length, 'a broken listener leaves nothing stuck', s.count);
  c.ok(t.errors.some((e) => e.includes('boom')), 'and its error is reported', t.errors);
  await t.ev(() => T.off()); t.errors.length = 0;
  // ---- an element of the game as a button
  await t.ev(() => {
    const el = (T.el = document.createElement('div'));
    el.style.cssText = 'position:absolute;left:380px;top:100px;width:80px;height:60px;pointer-events:auto;background:#335';
    T.wrap.append(el); T.detach = T.input.attach(el, 'jump');
  });
  await t.reset();
  await t.down(8, 420, 130);
  s = await t.state();
  c.ok(s.last.down.includes('jump') && (await t.ev(() => T.el.classList.contains('down') && T.el.style.touchAction === 'none')), 'attach: an own element presses the action and shows it', s.last.down);
  await t.move([8, 300, 40]); await t.up(8);
  s = await t.state();
  c.ok(s.count['released:jump'] === 1 && !(await t.ev(() => T.el.classList.contains('down'))), 'attach: released outside', s.count);
  await t.ev(() => T.detach()); await t.reset();
  await t.down(9, 420, 130); await t.up(9);
  s = await t.state();
  c.ok(!s.count['pressed:jump'] && (await t.ev(() => T.el.style.touchAction === '')), 'attach: detached', s.count);
  // ---- hide the stick
  await t.ev(() => T.input.setStick('move', { visible: false })); await t.reset();
  await t.down(10, 150, 260); await t.move([10, 190, 260]);
  s = await t.state();
  c.ok(s.last.move.mag === 0 && Math.abs(s.sums.px - 40) < 0.5, 'a hidden stick gives its area to the camera', s.sums);
  await t.up(10); await t.ev(() => T.input.setStick('move', { visible: true }));
  await t.down(11, 150, 260); await t.move([11, 190, 260]);
  s = await t.state();
  c.ok(s.last.move.x > 0.9, 'and works again when it is back', s.last.move);
  // ---- second reader
  await t.ev(() => { T.second = T.input.reader(); T.second.poll(0); });
  await t.reset(); await t.down(12, jx, jy); await t.up(12); s = await t.state();
  const second = await t.ev(() => { const a = T.second.poll(0), one = [a.pressed('jump'), a.down('jump'), a.move.x > 0.9]; const b = T.second.poll(0); return [...one, b.released('jump'), b.pressed('jump')]; });
  c.eq(second, [true, true, true, true, false], 'a second reader sees the same press on its own');
  c.ok(s.count['pressed:jump'] === 1, 'without taking it from the first');
  await t.up(11);
  // ---- left-handed
  await t.ev(() => T.input.mirror(true));
  const [mx, my] = await t.spot('jump');
  c.near(mx + jx, 844, 1, 'mirror: the buttons change sides');
  await t.reset(); await t.down(13, 700, 260); await t.move([13, 740, 260]); await t.down(14, mx, my);
  s = await t.state();
  c.ok(s.last.move.x > 0.9 && s.last.down.includes('jump'), 'mirror: stick right, buttons left', s.last);
  await t.up(13, 14); await t.ev(() => T.input.mirror(false));
  // ---- a menu is open
  await t.ev(() => T.input.enabled(false)); await t.frames(3); await t.reset();
  await t.ev(() => { T.prevented = []; window.addEventListener('touchstart', (e) => T.prevented.push(e.defaultPrevented)); });
  await t.down(15, 150, 260); await t.move([15, 190, 260]); await t.up(15); await t.down(16, jx, jy); await t.up(16);
  s = await t.state();
  c.ok(!s.on && s.last.move.mag === 0 && !Object.keys(s.count).length, 'disabled: hidden and silent', s.count);
  c.eq(await t.ev(() => T.prevented), [false, false], 'disabled: a menu below can scroll');
  await t.ev(() => T.input.enabled(true));
  // ---- cost of a poll
  const cost = await t.ev(() => { const a = performance.now(); for (let i = 0; i < 20000; i++) T.second.poll(0.016); return (performance.now() - a) / 20000; });
  c.ok(cost < 0.05, 'a poll is cheap: ' + (cost * 1000).toFixed(1) + ' us', cost);
  console.log('  poll ' + (cost * 1000).toFixed(1) + ' us');
  // ---- gone
  await t.ev(() => T.input.dispose()); await t.reset();
  await t.down(17, 150, 260); await t.move([17, 190, 260]); await t.up(17); await t.page.keyboard.press('Space');
  s = await t.ev(() => ({ log: T.log, count: T.count, kids: T.hud.children.length, style: T.canvas.style.touchAction, vars: T.hud.style.cssText, data: T.hud.dataset.input ?? null }));
  c.ok(!s.log.length && !s.kids && !s.style && !/touch/.test(s.vars) && s.data === null, 'dispose leaves nothing behind', s);
  c.eq(t.errors, [], 'html packaging: no errors');
  await t.close();

  // ---- fixed stick
  t = await open(browser, { ...land, setup: 'action', extra: { axes: { move: { fixed: true }, look: {} } } });
  const home = await t.ev(() => { const r = T.hud.firstElementChild.shadowRoot.querySelector('.stick').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  await t.down(1, home[0] + 45, home[1]);
  s = await t.state();
  c.ok(s.last.move.x > 0.9, 'fixed: a touch beside the centre already steers', s.last.move);
  await t.up(1); await t.down(2, home[0] + 20, home[1] - 170); await t.move([2, home[0] + 60, home[1] - 170]);
  s = await t.state();
  c.ok(s.last.move.mag === 0 && s.sums.px > 35, 'fixed: the rest of the screen turns the camera', s.sums);
  await t.up(2); await t.close();

  // ---- a laptop with a touch screen: controls hidden, then touched where a button would appear
  t = await open(browser, { ...land, touch: true, mobile: false, setup: 'action' });
  await t.page.mouse.move(300, 200); await t.page.mouse.move(420, 200); await wait(50);
  s = await t.state();
  c.ok(!s.on, 'hybrid: the mouse hides the controls', s.device);
  const [hx, hy] = await t.spot('jump');
  await t.reset(); await t.down(1, hx, hy); await t.up(1);
  s = await t.state();
  c.ok(s.on && !s.count['pressed:jump'], 'hybrid: the touch that shows the controls does not press one of them', s.count);
  await t.down(2, hx, hy); await t.up(2);
  s = await t.state();
  c.ok(s.count['pressed:jump'] === 1, 'hybrid: the next one does', s.count);
  await t.close();

  // ---- touch: 'never'
  t = await open(browser, { ...land, setup: 'action', extra: { touch: 'never' } });
  await t.down(1, 150, 260); await t.move([1, 190, 260]);
  s = await t.state();
  c.ok(!s.on && s.last.move.mag === 0 && s.sums.px > 35, "touch 'never': no controls and no invisible stick", s.sums);
  await t.up(1); await t.close();
}, { seconds: 58 });
c.done();
