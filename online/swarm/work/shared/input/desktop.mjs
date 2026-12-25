import { withBrowser, open } from './bench.mjs';
import { checker, wait } from './check.mjs';
const c = checker('desktop');
const pc = { touch: false, width: 1000, height: 600, scale: 1 };
await withBrowser(async (browser) => {
  // ---- keyboard
  let t = await open(browser, { ...pc, setup: 'action' });
  const k = t.page.keyboard, m = t.page.mouse;
  let s = await t.state();
  c.ok(!s.on && s.device === 'keyboard', 'no touch controls on a desktop', s);
  await m.click(500, 300);
  await t.reset();
  await k.down('w'); await k.down('d');
  s = await t.state();
  c.near(s.last.move.x, Math.SQRT1_2, 0.001, 'diagonal x'); c.near(s.last.move.y, -Math.SQRT1_2, 0.001, 'diagonal y points up');
  await k.up('w'); await k.down('a');
  s = await t.state();
  c.ok(s.last.move.x === -1, 'the newer of two opposite keys wins', s.last.move);
  await k.up('a');
  s = await t.state();
  c.ok(s.last.move.x === 1, 'and the older one continues', s.last.move);
  await k.up('d');
  await k.down('Shift'); s = await t.state(); c.ok(s.last.down.includes('sprint'), 'Shift by its short name'); await k.up('Shift');
  await t.reset();
  await t.ev(() => (T.pollEvery = 15));
  await k.press('Space'); await k.press('Space'); await k.press('e');
  await wait(1200); await t.ev(() => (T.pollEvery = 1)); s = await t.state();
  c.ok(s.count['pressed:jump'] === 2 && s.count['released:jump'] === 2 && s.count['pressed:dash'] === 1, 'keys pressed and released between two polls are all seen', s.count);
  // text fields and focused buttons
  await t.ev(() => {
    const box = document.createElement('div'); box.id = 'panel'; box.style.cssText = 'position:absolute;left:20px;top:20px;pointer-events:auto;z-index:9';
    box.innerHTML = '<input id=name><button id=ok style="display:block">OK</button><input id=range type=range>'; T.hud.append(box); T.clicks = 0; box.querySelector('#ok').onclick = () => T.clicks++;
  });
  await t.reset();
  await k.down('w');
  await t.frame.locator('#name').focus();
  s = await t.state();
  c.ok(s.last.move.mag === 0, 'focusing a text field stops walking');
  await k.up('w');
  await k.type('wasd e q');
  s = await t.state();
  c.ok(s.last.move.mag === 0 && !Object.keys(s.count).length && (await t.frame.locator('#name').inputValue()) === 'wasd e q', 'typing goes to the field only', s.count);
  await t.frame.locator('#ok').click();
  await k.press('Space');
  s = await t.state();
  c.ok((await t.ev(() => T.clicks)) === 1 && s.count['pressed:jump'] === 1, 'Space jumps after a mouse click on a button', [await t.ev(() => T.clicks), s.count]);
  await t.reset();
  await t.frame.locator('#name').focus(); await k.press('Tab'); await k.press('Space');
  s = await t.state();
  c.ok((await t.ev(() => T.clicks)) === 2 && !s.count['pressed:jump'], 'Space activates a button reached with Tab', [await t.ev(() => T.clicks), s.count]);
  await t.ev(() => { document.activeElement.blur(); T.hud.querySelector('#panel').remove(); });
  // lost keyup with Command
  await t.reset();
  await k.down('w'); await k.down('Meta'); await k.up('Meta');
  s = await t.state();
  c.ok(s.last.move.mag === 0, 'Command frees keys whose keyup never arrives'); await k.up('w');
  // enabled(false) and a direction held through a countdown
  await t.ev(() => T.input.enabled(false));
  await k.down('w'); await k.press('Space');
  s = await t.state();
  c.ok(s.last.move.mag === 0 && !s.count['pressed:jump'], 'disabled ignores keys', s.count);
  await t.ev(() => T.input.enabled(true));
  s = await t.state();
  c.ok(s.last.move.y === -1, 'a direction held through a countdown works at go'); await k.up('w');

  // ---- mouse: drag look, click, chords
  await t.reset();
  await m.move(400, 300); await m.down({ button: 'right' }); await m.move(450, 320, { steps: 5 });
  await m.down({ button: 'left' });
  s = await t.state();
  c.near(s.sums.px, 50, 0.1, 'right drag turns'); c.near(s.sums.dx, 0.25, 0.001, 'mouse drag sensitivity');
  c.ok(s.last.down.includes('fire'), 'left button fires while the right one is held', s.last.down);
  await m.up({ button: 'left' });
  s = await t.state(); c.ok(!s.last.down.includes('fire') && s.count['released:fire'] === 1, 'and stops', s.count);
  await m.move(460, 320); await m.up({ button: 'right' }); await m.move(700, 100);
  s = await t.state(); c.near(s.sums.px, 60, 0.1, 'turning ends with the button');
  await t.reset();
  await m.click(300, 200);
  s = await t.state();
  const tap = s.log.find((e) => e[0] === 'tap')?.[1];
  c.ok(tap && tap.x === 300 && tap.y === 200 && Math.abs(tap.nx + 0.4) < 1e-6 && Math.abs(tap.ny - 1 / 3) < 1e-6 && tap.type === 'mouse', 'a click is a tap with coordinates', tap);
  await m.click(302, 200); s = await t.state();
  c.ok(s.log.filter((e) => e[0] === 'tap').at(-1)?.[1].count === 2, 'double click counts');
  // drag that ends outside of the frame
  await t.reset();
  await m.move(500, 300); await m.down(); await m.move(-50, -40); await m.up();
  s = await t.state();
  c.ok(!s.last.down.length && s.count['released:fire'] === 1, 'release outside of the window', s.count);
  // wheel
  await t.reset();
  await m.move(500, 300); await m.wheel(0, 100); await m.wheel(0, 100); await wait(60);
  s = await t.state();
  c.near(s.sums.wheel, 2, 0.001, 'two notches'); c.near(s.sums.zoom, Math.exp(-0.32), 0.001, 'wheel down zooms out');
  await t.ev(() => T.input.lookSign(-1, -1)); await t.reset();
  await m.down({ button: 'right' }); await m.move(510, 310); await m.up({ button: 'right' });
  s = await t.state();
  c.ok(s.sums.dx < 0 && s.sums.dy < 0 && s.sums.px > 0, 'lookSign inverts the camera, not the raw pan', s.sums);
  c.eq(t.errors, [], 'no errors on desktop');

  // ---- gamepad (mocked hardware)
  await t.ev(() => {
    const pad = (window.PAD = { index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), vibrationActuator: { playEffect: async (...a) => { window.RUMBLE = a; } } });
    navigator.getGamepads = () => [null, pad];
    window.dispatchEvent(new Event('gamepadconnected'));
    T.press = (i, v = 1) => (pad.buttons[i] = { pressed: v > 0.1, value: v });
    T.input.lookSign(1, 1);
  });
  await t.reset();
  await t.ev(() => { T.press(0); PAD.axes = [0.7, -0.7, 0, 0]; });
  s = await t.state();
  c.ok(s.device === 'gamepad' && s.count['pressed:jump'] === 1 && s.last.move.x > 0.6 && s.last.move.y < -0.6 && s.last.move.mag <= 1.0001, 'pad stick and button', s.last.move);
  await t.ev(() => { T.press(0, 0); PAD.axes = [0.1, 0.1, 1, 0]; T.input.vibrate(40); });
  await wait(300); s = await t.state();
  c.ok(s.last.move.mag === 0 && s.sums.dx > 0.4 && Math.abs(s.sums.dy) < 1e-9, 'dead zone, right stick turns over time', s.sums);
  c.ok((await t.ev(() => T.input.hint('jump'))) === 'A' && (await t.ev(() => window.RUMBLE?.[0])) === 'dual-rumble', 'hint and rumble follow the pad');
  await t.ev(() => { PAD.axes = [0, 0, 0, 0]; T.press(12); }); s = await t.state();
  c.ok(s.last.move.y === -1, 'free d-pad walks', s.last.move);
  await t.ev(() => { PAD.connected = false; }); s = await t.state();
  c.ok(s.last.move.mag === 0, 'unplugging releases everything');
  await m.move(200, 200); await m.move(260, 260); s = await t.state();
  c.ok(s.device === 'keyboard' && (await t.ev(() => T.input.hint('jump'))) === 'Space', 'back to keyboard hints', s.device);
  c.eq(t.errors, [], 'no errors with a gamepad');
  await t.close();
}, { seconds: 58 });
c.done();
