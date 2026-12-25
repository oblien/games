import { openLab } from '/home/games/online/testkit/lab.mjs';
const out = '/tmp/claude-0/s/473610495019/scratchpad/work/mosslight/shots/';
const t0 = Date.now(), log = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ...a);
const lab = await openLab({ game: 'mosslight', players: 1, room: false, view: 'desktop', draw: 'first', seconds: 240 });
try {
  const p = lab.host; await p.until(() => window.__qa?.frame.me?.seen, null, { timeout: 90000 }); log('in');
  await p.draw(true);
  const cost = await p.eval(() => { const q = window.__qa, g = q.island.gfx, gl = g.renderer.getContext(), px = new Uint8Array(4), rows = []; for (let i = 0; i < 4; i++) { const t = performance.now(); g.render(q.island.scene, q.island.camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); rows.push(Math.round(performance.now() - t)); } return { rows, size: [g.canvas.width, g.canvas.height], level: q.island.quality.settings.name, software: g.software, aa: gl.getContextAttributes().antialias, samples: gl.getParameter(gl.SAMPLES), stats: g.stats() }; });
  log('render ms', JSON.stringify(cost));
  const t = Date.now(); try { await p.shot(out + 'solo.jpg', { timeout: 100000 }); log('shot', Date.now() - t, 'ms'); } catch (e) { log('no shot', e.message.split('\n')[0]); }
} catch (e) { log('FAILED', e.message.slice(0, 600)); } finally { await lab.close(); log('closed'); }
