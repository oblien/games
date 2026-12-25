// Together with the real stage.js: layers, HUD hints, menus on top, touch and mouse.
import { withBrowser, open, bundle } from './bench.mjs';
import { checker, wait } from './check.mjs';
const c = checker('stage');
const code = await bundle('/tmp/claude-0/s/473610495019/scratchpad/work/shared/input/skins.js');
await withBrowser(async (browser) => {
  for (const skin of ['glass', 'arcade']) {
    const t = await open(browser, { width: 844, height: 390, scale: 1, code, extra: { skin, top: 56 }, picture: 'data:,' });
    const info = () => t.ev(() => { const st = document.querySelector('.st'); return { input: st.dataset.input, skin: T.hud.querySelector('.onvo-input').dataset.skin, bottom: parseFloat(st.style.getPropertyValue('--touch-bottom')), right: parseFloat(st.style.getPropertyValue('--touch-right')), on: T.hud.querySelector('.onvo-input').classList.contains('on') }; });
    let s = await info();
    c.ok(s.input === 'touch' && s.on && s.skin === skin && s.bottom > 100 && s.right > 100, skin + ': the whole stage knows the device and the room for the thumbs', s);
    await t.ev(() => { T.presses = []; T.input.on('press', (a) => T.presses.push(a)); T.moves = 0; const poll = T.input.reader(); T.read = () => { const f = poll.poll(0.016); return { mag: f.move.mag, look: f.look.px, down: f.down('attack') }; }; T.read(); });
    await t.down(1, 110, 300); await t.move([1, 162, 300]); await t.down(2, ...(await t.spot("attack")).slice(0, 2)); await t.down(3, 500, 180); await t.move([3, 530, 180]);
    let r = await t.ev(() => T.read());
    c.ok(r.mag > 0.9 && r.down && Math.abs(r.look - 30) < 0.5, skin + ': stick, button and camera at once through the layers of the stage', r);
    await t.up(1, 2, 3);
    c.eq(await t.ev(() => T.presses), ['attack'], skin + ': one press');
    c.eq(t.errors, [], skin + ': no errors');
    const boxes = await t.ev(() => [...T.hud.querySelector('.onvo-input').shadowRoot.querySelectorAll('button')].map((b) => { const q = b.getBoundingClientRect(); return [b.dataset.action, q.left, q.top, q.right, q.bottom]; }));
    if (skin === 'arcade') for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const [a, b] = [boxes[i], boxes[j]];
      c.ok(a[3] <= b[1] || b[3] <= a[1] || a[4] <= b[2] || b[4] <= a[2], 'square buttons do not overlap: ' + a[0] + ' ' + b[0], [a, b]);
    }
    await t.ev(() => T.input.dispose());
    c.eq(await t.ev(() => { const st = document.querySelector('.st'); return [st.dataset.input ?? null, st.style.getPropertyValue('--touch-bottom')]; }), [null, ''], skin + ': dispose cleans the stage too');
    await t.close();
  }
}, { seconds: 58 });
c.done();
