import { openLab } from '/home/games/online/testkit/lab.mjs';
const lab = await openLab({ game: 'league-of-football', players: 1, view: ['desktop'], draw: [process.argv[2] === 'draw' ? 'first' : false], seconds: 80, room: false });
const t0 = Date.now(), log = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1), ...a);
const [p] = lab.players;
try {
  await p.until(() => window.__qa?.ready, null, 60000); log('ready');
  await p.until(() => window.__screen === 'title', null, 30000); log('title');
  for (let i = 0; i < 3; i++) {
    const a = Date.now();
    const list = await p.eval(() => [...document.querySelectorAll('button')].map((b) => { const r = b.getBoundingClientRect(), s = getComputedStyle(b); return [b.textContent.trim().slice(0, 24), b.getAttribute('aria-label'), Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height), s.visibility, s.display, !!b.closest('[inert]'), !!b.closest('[aria-hidden=true]')]; }));
    log('eval took', Date.now() - a, JSON.stringify(list).slice(0, 900));
    log('fps', (await p.fps(1000)).toFixed(1));
    await new Promise((r) => setTimeout(r, 1500));
  }
  const n = await p.frame.getByRole('button', { name: /practice/i }).all(); log('role count', n.length);
  if (n[0]) { const a = Date.now(); log('box', JSON.stringify(await n[0].boundingBox({ timeout: 8000 }).catch((e) => e.message.slice(0, 200))), Date.now() - a, 'ms'); }
} catch (e) { log('ERROR', e.message.split('\n')[0]); } finally { console.log(JSON.stringify(p.log ?? []).slice(0, 800)); await lab.close(); }
