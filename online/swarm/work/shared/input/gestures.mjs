// Gestures per genre: strategy, runner, one thumb, twin stick, driving.
import { withBrowser, open } from './bench.mjs';
import { checker, wait } from './check.mjs';
const c = checker('gestures');
const land = { width: 844, height: 390, insets: { top: 56, left: 0, right: 0, bottom: 21 } }, port = { width: 390, height: 844, insets: { top: 64, left: 0, right: 0, bottom: 34 } };
await withBrowser(async (browser) => {
  // ---- strategy: pan, pinch, tap, double tap, long press
  let t = await open(browser, { ...port, setup: 'strategy', scale: 1 });
  await t.down(1, 100, 300); await t.move([1, 130, 320]); await t.move([1, 160, 340]);
  let s = await t.state();
  c.near(s.sums.px, 60, 0.5, 'one finger pans: x'); c.near(s.sums.py, 40, 0.5, 'one finger pans: y');
  c.ok(s.last.pointer.down && s.last.pointer.dx === 60 && s.last.pointer.dy === 40, 'the pointer knows the offset from its start', s.last.pointer);
  await t.reset();
  await t.down(2, 260, 340);
  s = await t.state();
  c.ok(!s.last.pointer.down && s.count['pointer.released'] === 1, 'a second finger ends the drag of the first', s.count);
  await t.move([1, 110, 340], [2, 310, 340]);
  s = await t.state();
  c.near(s.sums.zoom, 2, 0.02, 'pinch from 100 to 200 px zooms by 2'); c.near(s.sums.px, 0, 0.5, 'a symmetric pinch does not pan');
  await t.reset();
  await t.move([1, 130, 370], [2, 330, 370]);
  s = await t.state();
  c.near(s.sums.px, 20, 0.5, 'two fingers pan once, not twice: x'); c.near(s.sums.py, 30, 0.5, 'two fingers pan once, not twice: y'); c.near(s.sums.zoom, 1, 0.01, 'and do not zoom');
  await t.reset();
  await t.up(2); await t.move([1, 140, 370]);
  s = await t.state();
  c.near(s.sums.px, 10, 0.5, 'the remaining finger pans on without a jump');
  await t.up(1);
  s = await t.state();
  c.ok(!s.count.tap && !s.count['pointer.pressed'], 'a pinch never ends in a tap', s.count);
  await t.reset();
  await t.down(3, 200, 400); await t.up(3);
  s = await t.state();
  const tap = s.log.find((l) => l[0] === 'tap')?.[1];
  c.ok(s.count.tap === 1 && tap.x === 200 && tap.y === 400 && tap.count === 1 && tap.zone === 'open', 'a tap has its position', tap);
  c.near(tap.nx, 200 / 195 - 1, 0.001, 'nx for a raycaster'); c.near(tap.ny, 1 - 400 / 422, 0.001, 'ny points up');
  await wait(500); await t.reset();
  await t.down(4, 200, 400); await t.up(4); await t.down(41, 205, 402); await t.up(41);
  s = await t.state();
  c.eq(s.log.filter((l) => l[0] === 'tap').map((l) => l[1].count), [1, 2], 'a quick second tap at the same place counts 2');
  await wait(500); await t.down(42, 205, 402); await t.up(42);
  s = await t.state();
  c.eq(s.log.filter((l) => l[0] === 'tap').at(-1)[1].count, 1, 'a late one starts again at 1');
  await t.reset();
  await t.down(5, 200, 500); await wait(560);
  s = await t.state();
  c.ok(s.log.filter((l) => l[0] === 'longpress').length === 1, 'long press fires while the finger is down', s.log);
  await t.up(5);
  s = await t.state();
  c.ok(!s.count.tap, 'a long press is not a tap as well', s.count);
  await t.reset();
  await t.down(6, 200, 500); await t.move([6, 230, 500]); await wait(560); await t.up(6);
  s = await t.state();
  c.ok(!s.log.some((l) => l[0] === 'longpress'), 'a drag is not a long press');
  c.eq(t.errors, [], 'strategy: no errors');
  await t.close();

  // ---- runner: swipes
  t = await open(browser, { ...port, setup: 'strategy', scale: 1, extra: { axes: {} } });
  const swipe = async (id, x, y, dx, dy, n = 4) => { await t.down(id, x, y); for (let i = 1; i <= n; i++) await t.move([id, x + (dx * i) / n, y + (dy * i) / n]); };
  for (const [i, [dir, dx, dy]] of [['right', 90, 6], ['left', -90, 6], ['up', 6, -90], ['down', 6, 90]].entries()) {
    await t.reset();
    await swipe(10 + i, 190, 400, dx, dy);
    s = await t.state();
    c.ok(s.count['swipe:' + dir] === 1, 'swipe ' + dir + ' is reported before the finger lifts', s.count);
    await t.up(10 + i);
    s = await t.state();
    c.ok(Object.keys(s.count).filter((k) => k.startsWith('swipe')).length === 1 && s.count['swipe:' + dir] === 1 && !s.count.tap, 'exactly once, and no tap', s.count);
  }
  await t.reset();
  await swipe(20, 120, 400, 90, 0); for (let i = 1; i <= 4; i++) await t.move([20, 210, 400 - 25 * i]);
  s = await t.state();
  c.ok(s.count['swipe:right'] === 1 && s.count['swipe:up'] === 1, 'two swipes without lifting the finger', s.count);
  await t.up(20); await t.reset();
  await t.down(21, 120, 400); for (let i = 1; i <= 12; i++) { await t.move([21, 120 + i * 5, 400]); await wait(45); }
  await t.up(21);
  s = await t.state();
  c.ok(!Object.keys(s.count).some((k) => k.startsWith('swipe')), 'a slow drag is not a swipe', s.count);
  await t.close();

  // ---- one thumb, anywhere on the screen
  t = await open(browser, { ...port, setup: 'thumb', scale: 1 });
  for (const [i, [x, y]] of [[60, 200], [330, 260], [200, 700]].entries()) {
    await t.down(30 + i, x, y); await t.move([30 + i, x + 40, y]);
    s = await t.state();
    c.ok(s.last.move.x > 0.9 && Math.abs(s.last.move.y) < 0.01, 'the stick appears at ' + x + ',' + y, s.last.move);
    await t.move([30 + i, x + 140, y]); await t.move([30 + i, x + 120, y]);
    s = await t.state();
    c.ok(s.last.move.x > 0.9, 'and follows a thumb that runs away', s.last.move);
    await t.move([30 + i, x + 30, y]);
    s = await t.state();
    c.ok(s.last.move.x < -0.3, 'so that turning around works at once', s.last.move);
    await t.up(30 + i);
  }
  s = await t.state();
  c.eq(s.last.move, { x: 0, y: 0, mag: 0, ring: false }, 'released is exactly zero');
  await t.close();
  t = await open(browser, { width: 900, height: 600, touch: false, setup: 'thumb', scale: 1 });
  await t.page.mouse.move(300, 300); await t.page.mouse.down(); await t.page.mouse.move(300, 360);
  s = await t.state();
  c.ok(s.last.move.y > 0.9, 'a mouse drag steers the same way', s.last.move);
  await t.page.mouse.move(1200, 340); await t.page.mouse.up();
  s = await t.state();
  c.ok(s.last.move.mag === 0, 'and stops when it is released outside', s.last.move);
  await t.close();

  // ---- twin stick
  t = await open(browser, { ...land, setup: 'twin', scale: 1 });
  await t.down(1, 160, 290); await t.move([1, 160, 250]);
  await t.down(2, 700, 290); await t.move([2, 660, 290]);
  s = await t.state();
  c.ok(s.last.move.y < -0.9 && s.last.aim.x < -0.9 && s.last.down.includes('shoot'), 'left thumb walks up while the right one fires left', s.last);
  await t.move([2, 694, 290]);
  s = await t.state();
  c.ok(!s.last.down.includes('shoot'), 'back in the middle it stops firing', s.last);
  await t.move([2, 700, 250]); await t.up(2);
  s = await t.state();
  c.ok(s.last.aim.mag === 0 && !s.last.down.length && s.last.move.y < -0.9, 'lifting one thumb leaves the other alone', s.last);
  await t.up(1);
  await t.close();

  // ---- driving
  t = await open(browser, { ...land, setup: 'drive', scale: 1 });
  const gas = await t.spot('gas'), left = await t.spot('left'), right = await t.spot('right');
  c.ok(Math.abs(left[1] - right[1]) < 0.5 && left[2] === right[2] && left[0] < right[0], 'left and right are an even pair', { left, right });
  await t.down(1, gas[0], gas[1]); await t.down(2, left[0], left[1]);
  s = await t.state();
  c.eq(s.last.down.sort(), ['gas', 'left'], 'gas and left together');
  await t.up(2); await t.down(3, right[0], right[1]);
  s = await t.state();
  c.eq(s.last.down.sort(), ['gas', 'right'], 'changing the direction keeps the gas');
  await t.up(1, 3);
  c.eq(t.errors, [], 'drive: no errors');
  await t.close();
}, { seconds: 58 });
c.done();
