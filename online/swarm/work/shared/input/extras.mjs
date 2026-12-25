// Options and smaller promises of the documentation.
import { withBrowser, open } from './bench.mjs';
import { checker, wait } from './check.mjs';
const c = checker('extras');
const land = { width: 844, height: 390, scale: 1, insets: { top: 56, left: 0, right: 0, bottom: 21 } };
const vib = 'window.VIB=[];Object.defineProperty(Navigator.prototype,"vibrate",{configurable:true,value:(ms)=>(VIB.push(ms),true)})';
await withBrowser(async (browser) => {
  // ---- toggle, haptics, runtime buttons
  let t = await open(browser, { ...land, setup: 'shooter', before: vib });
  let s;
  const [zx, zy] = await t.spot('zoom');
  await t.down(1, zx, zy); await t.up(1);
  s = await t.state();
  c.ok(s.last.down.includes('zoom') && s.count['pressed:zoom'] === 1, "hold 'toggle': stays down after the finger lifts", s.last.down);
  await t.down(2, zx, zy); await t.up(2);
  s = await t.state();
  c.ok(!s.last.down.includes('zoom') && s.count['released:zoom'] === 1 && !s.count['cancelled:zoom'], 'second tap releases', s.count);
  await t.down(3, zx, zy); await t.up(3); await t.ev(() => T.input.focus(false)); await t.ev(() => T.input.focus(true));
  s = await t.state();
  c.ok(!s.last.down.includes('zoom') && s.count['cancelled:zoom'] === 1, 'losing focus releases a toggled button', s.count);
  c.ok((await t.ev(() => VIB.length)) >= 3 && (await t.ev(() => VIB[0])) === 8, 'short vibration on a press');
  const box = await t.ev(() => {
    T.input.setButton('bonus', { slot: 'f', icon: 'star', label: 'Bonus', count: 2, color: 'rgb(200, 30, 90)' });
    const el = T.hud.firstElementChild.shadowRoot.querySelector('[data-action=bonus]'), r = el.getBoundingClientRect();
    return { w: r.width, x: r.x, label: el.querySelector('.label').textContent, count: el.querySelector('.count').textContent, svg: !!el.querySelector('.icon svg'), bg: getComputedStyle(el.querySelector('.face')).background.includes('200, 30, 90') };
  });
  c.ok(box.w >= 48 && box.x > 400 && box.label === 'Bonus' && box.count === '2' && box.svg && box.bg, 'setButton creates a button at run time', box);
  await t.down(4, ...(await t.spot('bonus')).slice(0, 2)); await t.up(4);
  s = await t.state();
  c.ok(s.log.some((l) => l[0] === 'press' && l[1] === 'bonus'), 'and it works', s.log.slice(-4));
  // icon names: own, alias, unknown
  const shape = (icon, label) => t.ev(([icon, label]) => { T.input.setButton('bonus', { icon, label }); const el = T.hud.firstElementChild.shadowRoot.querySelector('[data-action=bonus]'); return [!!el.querySelector('.icon svg'), el.querySelector('.icon').textContent, el.querySelector('.label').textContent]; }, [icon, label]);
  c.eq(await shape('hand', 'Slap'), [true, '', 'Slap'], 'an icon name of stage.js works');
  c.eq(await shape('constructor', 'Odd'), [false, '', 'Odd'], 'an unknown icon name shows the label only');
  c.ok(t.errors.length === 1 && /unknown icon "constructor"/.test(t.errors[0]), 'and says so once', t.errors); t.errors.length = 0;
  c.eq(await shape('🍕', ''), [false, '🍕', ''], 'an emoji works');
  c.eq(await shape('<circle cx="12" cy="12" r="5"/>', ''), [true, '', ''], 'SVG content works');
  c.eq(await t.ev(() => { T.input.setButton('bonus', { icon: 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22/%3E' }); return T.hud.firstElementChild.shadowRoot.querySelector('[data-action=bonus] .icon img').alt; }), '', 'a data image works');
  await shape('star', 'Bonus');
  // cooldown runs down by itself
  await t.ev(() => T.input.setButton('jump', { cooldown: 0.5 }));
  const cooling = () => t.ev(() => T.hud.firstElementChild.shadowRoot.querySelector('[data-action=jump]').classList.contains('cooling'));
  c.ok(await cooling(), 'a cooldown starts'); await wait(750);
  c.ok(!(await cooling()), 'and ends by itself');
  await t.ev(() => T.input.setButton('jump', { cooldown: [2, 4] }));
  const dash = await t.ev(() => { const el = T.hud.firstElementChild.shadowRoot.querySelector('[data-action=jump]'); return [parseFloat(el.querySelector('.cool circle').style.strokeDashoffset), el.querySelector('.secs').textContent]; });
  c.near(dash[0], 50, 4, 'half of the cooldown is half of the circle'); c.eq(dash[1], '2', 'with the seconds in the middle');
  c.eq(t.errors, [], 'no errors'); await t.close();

  t = await open(browser, { ...land, setup: 'shooter', before: vib, extra: { haptics: false, icons: { jump: '<path id="mine" d="M2 2h20v20H2z"/>' }, theme: { accent: 'rgb(1, 200, 3)', radius: '30%' }, css: '.stick{opacity:.11}' } });
  await t.down(1, ...(await t.spot('jump')).slice(0, 2)); await t.up(1); await t.frames(3);
  c.eq(await t.ev(() => VIB.length), 0, 'haptics: false is silent');
  c.ok(await t.ev(() => { const el = T.hud.firstElementChild.shadowRoot.querySelector('[data-action=jump] .icon svg'); return el.getAttribute('fill') === 'currentColor' && !!el.querySelector('#mine'); }), 'the option icons wins over the built-in name');
  const look = await t.ev(() => { const r = T.hud.firstElementChild.shadowRoot, f = getComputedStyle(r.querySelector('.main .face')); return [f.backgroundColor + f.background, f.borderTopLeftRadius, getComputedStyle(r.querySelector('.stick')).opacity]; });
  c.ok(look[0].includes('1, 200, 3') && look[1] === '30%' && look[2] === '0.11', 'theme and css options arrive', look);
  const vars = await t.ev(() => ['left', 'right', 'bottom'].map((k) => parseFloat(T.hud.style.getPropertyValue('--touch-' + k))));
  c.ok(vars[0] > 100 && vars[1] > 100 && vars[2] > 100, 'the HUD can read the room for the thumbs', vars);
  await t.ev(() => T.input.enabled(false));
  c.eq(await t.ev(() => ['left', 'right', 'bottom'].map((k) => T.hud.style.getPropertyValue('--touch-' + k))), ['0px', '0px', '0px'], 'and gets it back when they are hidden');
  await t.close();

  // ---- own elements: lit by a key too, inside a container surface, toggled
  t = await open(browser, { width: 900, height: 600, scale: 1, touch: false, setup: 'action' });
  await t.ev(() => {
    const el = (T.el = document.createElement('div'));
    el.style.cssText = 'position:absolute;left:100px;top:100px;width:80px;height:60px;pointer-events:auto;background:#335';
    T.wrap.append(el); T.detach = T.input.attach(el, 'block', { hold: 'toggle' });
  });
  await t.page.mouse.click(300, 300); await t.page.keyboard.down('q'); await t.frames(3);
  c.ok(await t.ev(() => T.el.classList.contains('down')), 'an attached element lights up with its key');
  await t.page.keyboard.up('q'); await t.reset(); await t.page.mouse.click(140, 130);
  s = await t.state();
  c.ok(s.last.down.includes('block') && !s.count['pressed:fire'], 'a mouse click toggles it and does not shoot', s.count);
  await t.ev(() => T.input.focus(false));
  c.ok(!(await t.ev(() => T.el.classList.contains('down'))), 'and focus loss clears it on the element as well');
  await t.ev(() => T.input.focus(true));
  // Safari on a Mac: pinch on the trackpad
  await t.reset();
  await t.ev(() => { for (const [type, scale] of [['gesturestart', 1], ['gesturechange', 1.2], ['gesturechange', 1.5]]) { const e = new Event(type, { bubbles: true, cancelable: true, composed: true }); e.scale = scale; T.canvas.dispatchEvent(e); T.blocked = e.defaultPrevented; } });
  s = await t.state();
  c.ok(Math.abs(s.sums.zoom - 1.5) < 0.001 && (await t.ev(() => T.blocked)), 'a Safari trackpad pinch zooms the game, not the page', s.sums.zoom);
  // right drag that ends above the HUD
  await t.page.mouse.move(400, 400); await t.page.mouse.down({ button: 'right' }); await t.page.mouse.move(140, 130); await t.page.mouse.up({ button: 'right' });
  c.ok(await t.ev(() => { const e = new MouseEvent('contextmenu', { bubbles: true, cancelable: true }); T.el.dispatchEvent(e); return e.defaultPrevented; }), 'no browser menu after a camera drag that ends above the HUD');
  await wait(450);
  c.ok(!(await t.ev(() => { const e = new MouseEvent('contextmenu', { bubbles: true, cancelable: true }); T.el.dispatchEvent(e); return e.defaultPrevented; })), 'a normal right click there is untouched');
  c.eq(t.errors, [], 'no errors with own elements'); await t.close();

  // ---- a container as the surface, with real page elements inside
  t = await open(browser, { ...land, setup: 'action' });
  await t.ev(() => {
    T.stopped = true; T.input.dispose();
    const box = (T.box = document.createElement('div')); box.style.cssText = 'position:absolute;inset:0;touch-action:none';
    box.innerHTML = '<div id=list style="position:absolute;left:0;top:60px;width:200px;height:120px;overflow:auto;touch-action:pan-y"><p style="height:900px">long</p></div><button id=ok style="position:absolute;left:300px;top:60px;min-height:0!important">ok</button><div id=own style="position:absolute;left:420px;top:60px;width:80px;height:80px"></div><input id=name style="position:absolute;left:520px;top:60px;width:100px;height:40px">';
    T.wrap.append(box);
    T.clicks = 0; box.querySelector('#ok').onclick = () => T.clicks++;
    T.presses = [];
    T.input = T.createOn(box, { actions: { fire: { mouse: 0 }, use: {} }, axes: { move: {}, look: {} } });
    T.input.attach(box.querySelector('#own'), 'use');
    T.input.on('press', (a) => T.presses.push(a));
  });
  const read = () => t.ev(() => { const f = T.input.poll(0.016); return { move: { ...f.move }, look: { ...f.look }, tap: f.tap, pointer: f.pointer.down, presses: T.presses.splice(0), clicks: T.clicks }; });
  await read();
  await t.down(1, 100, 120); await t.move([1, 100, 90]); s = await read();
  c.ok(!s.move.mag && !s.pointer && !s.look.py, 'a scrolling panel inside the surface keeps its touch', s);
  await t.up(1); await wait(900); /* a tap that stops a fling is not a click in any browser */ await t.down(2, 315, 75); await t.up(2); await wait(400); s = await read();
  c.ok(s.clicks === 1 && !s.tap, 'a normal button inside still gets its click', s);
  await t.down(3, 460, 100); s = await read();
  c.ok(s.presses.join() === 'use' && !s.pointer, 'an attached element inside does not steer as well', s);
  await t.up(3); await read();
  await t.down(4, 700, 200); await t.move([4, 730, 200]); s = await read();
  c.ok(s.pointer && Math.abs(s.look.px - 30) < 0.5, 'the free area works', s);
  await t.up(4);
  // typing on a phone, then playing on
  await t.ev(() => T.box.querySelector('#name').focus());
  await t.down(5, 700, 200); await t.up(5);
  c.ok(await t.ev(() => document.activeElement === document.body), 'touching the game closes the keyboard of a text field');
  c.eq(t.errors, [], 'container: no errors'); await t.close();
}, { seconds: 58 });
c.done();
