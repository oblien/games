import { openLab } from '/home/games/online/testkit/lab.mjs';
const t = Date.now(), T = (m) => console.log(((Date.now() - t) / 1000).toFixed(1) + 's', m);
const lab = await openLab({ game: process.cwd(), players: 1, room: false, view: 'phone', draw: 'first', seconds: 50 });
const p = lab.host;
try {
  await p.until(() => window.__screen?.() === 'title');
  await p.click(/practice/i);
  await p.page.waitForTimeout(600);
  await p.until(() => window.__screen() === 'lobby'); T('lobby'); await p.click(/start/i);
  await p.until(() => window.__screen() === 'play');
  T('play');
  const probe = () => p.eval(() => {
    const deep = (x, y) => { let e = document.elementFromPoint(x, y), out = []; while (e) { out.push(e.tagName + '.' + (e.getAttribute('class') || e.id) + (e.getAttribute('part') ? '[' + e.getAttribute('part') + ']' : '')); const n = e.shadowRoot?.elementFromPoint(x, y); if (!n || n === e) break; e = n; } return out.join(' > '); };
    const host = document.querySelector('.onvo-input'); const sticks = [...(host?.shadowRoot?.querySelectorAll('.stick') ?? [])].map((s) => { const r = s.getBoundingClientRect(), c = getComputedStyle(s); return { cls: s.className, x: r.x | 0, y: r.y | 0, w: r.width | 0, op: c.opacity, disp: c.display, vis: c.visibility }; });
    return { under: deep(90, innerHeight - 160), size: [innerWidth, innerHeight], sticks, host: host?.className, move: window.__net.stats.inputs, touchPoints: navigator.maxTouchPoints, coarse: matchMedia('(pointer: coarse)').matches };
  });
  T(JSON.stringify(await probe()));
  const h = p.page.viewportSize().height;
  await p.touch([{ id: 1, x: 90, y: h - 160 }], 'start'); await p.touch([{ id: 1, x: 130, y: h - 160 }], 'move'); await p.touch([{ id: 1, x: 160, y: h - 160 }], 'move');
  await p.page.waitForTimeout(400);
  T('held ' + JSON.stringify(await probe()));
  await p.shot('shots/stick.jpg');
  await p.touch([], 'end');
} catch (e) { console.log('FAIL', e.message.slice(0, 600)); }
await lab.close();
