// Real geometry: every button of the biggest layout on nine screens, touched with a real finger.
import { withBrowser, open } from './bench.mjs';
import { checker } from './check.mjs';
const c = checker('layout');
const screens = [
  [320, 568, { top: 64, right: 0, bottom: 0, left: 0 }], [568, 320, { top: 56, right: 0, bottom: 0, left: 0 }], [360, 640, { top: 64, right: 0, bottom: 0, left: 0 }],
  [390, 844, { top: 100, right: 0, bottom: 34, left: 0 }], [844, 390, { top: 56, right: 47, bottom: 21, left: 47 }], [768, 1024, { top: 64, right: 0, bottom: 20, left: 0 }],
  [1024, 768, { top: 64, right: 0, bottom: 20, left: 0 }], [932, 430, { top: 0, right: 59, bottom: 21, left: 59 }], [667, 375, { top: 56, right: 0, bottom: 0, left: 0 }],
];
await withBrowser(async (browser) => {
  for (const [width, height, insets] of screens) {
    const name = width + 'x' + height + ' ';
    // Thirteen buttons and a stick do not fit into 320 px. That size gets what a real game has.
    const setup = Math.min(width, height) < 360 ? 'moba' : 'full';
    const t = await open(browser, { width, height, scale: 1, setup, insets });
    const boxes = await t.ev(() => {
      const root = T.hud.firstElementChild.shadowRoot;
      return [...root.querySelectorAll('button,.stick')].map((el) => {
        const r = el.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
        return { name: el.dataset.action || 'stick', x, y, r: r.width / 2, w: r.width, h: r.height, hit: el.dataset.action ? root.elementFromPoint(x, y)?.closest('button')?.dataset.action : 'stick' };
      });
    });
    c.ok(boxes.length === (setup === 'full' ? 14 : 9), name + 'has every control', boxes.length);
    for (const b of boxes) {
      c.ok(b.w >= 48 && Math.abs(b.w - b.h) < 0.1, name + b.name + ' is at least 48 px and round', b);
      c.ok(b.x - b.r >= insets.left && b.x + b.r <= width - insets.right && b.y - b.r >= insets.top && b.y + b.r <= height - insets.bottom, name + b.name + ' is inside the safe area', b);
      c.ok(b.hit === b.name, name + b.name + ' is on top at its centre', b);
    }
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++)
      c.ok(Math.hypot(boxes[i].x - boxes[j].x, boxes[i].y - boxes[j].y) >= boxes[i].r + boxes[j].r + 4, name + boxes[i].name + ' does not touch ' + boxes[j].name);
    // One tap in the middle of every button, one near its rim.
    let id = 1;
    for (const b of boxes) if (b.name !== 'stick') {
      await t.down(id, b.x, b.y); await t.up(id++);
      await t.down(id, b.x + b.r * 0.66, b.y - b.r * 0.66); await t.up(id++);
    }
    const s = await t.state();
    const wrong = boxes.filter((b) => b.name !== 'stick' && s.count['pressed:' + b.name] !== 2 && !s.log.some((l) => l[0] === 'denied'));
    c.ok(!wrong.length, name + 'each button answers to its own two taps', { wrong: wrong.map((b) => b.name), count: s.count });
    c.ok(!s.count.tap && !s.last.move.mag, name + 'none of them reached the game world', s.count);
    c.eq(t.errors, [], name + 'no errors');
    await t.close();
  }
}, { seconds: 58 });
c.done();
