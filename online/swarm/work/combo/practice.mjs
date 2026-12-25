import { openLab } from '/home/games/online/testkit/lab.mjs';
const t = Date.now(), T = (m) => console.log(((Date.now() - t) / 1000).toFixed(1) + 's', m);
const lab = await openLab({ game: process.cwd(), players: 1, room: false, view: 'phone', draw: 'first', seconds: 40 });
const p = lab.host;
try {
  await p.until(() => window.__screen?.() === 'title');
  await p.eval(() => { const n = window.__net, act = n.act; window.__acts = []; const orig = act; n.act = (...a) => { const r = orig(...a); window.__acts.push([a[0], JSON.stringify(a[1] ?? null)]); Promise.resolve(r).then((v) => window.__acts.push(['ok', a[0]]), (e) => window.__acts.push(['no', a[0], String(e.message ?? e)])); return r; }; });
  await p.click(/practice/i); T('clicked');
  for (let i = 0; i < 4; i++) { await p.page.waitForTimeout(1300); T(JSON.stringify(await p.eval(() => ({ screen: window.__screen(), phase: window.__net.phase, lobby: window.__net.shared.lobby, players: window.__net.players.map((x) => [x.name, x.isBot]), acts: window.__acts })))); }
  await p.shot('shots/practice.jpg');
  console.log('errors', p.errors, p.logs.slice(-5));
} catch (e) { console.log('FAIL', e.message.slice(0, 600)); }
await lab.close();
