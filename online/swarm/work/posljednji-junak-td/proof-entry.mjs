import * as L from '../posljednji-junak-3d/lift/entry.mjs';
window.boot = async (id, w, h, heroes = 2, steps = 200) => {
  document.body.innerHTML = '<div id=box style="position:absolute;inset:0"><canvas id=hud style="position:absolute;inset:0;width:100%;height:100%"></canvas></div>';
  L.Vo(); L.DM(); L.Lx();
  const book = L.Ug(); book.stars.fill(3); book.joined = heroes > 1;
  const t = L.i1(book, 'campaign', id, false, 77);
  const hud = document.getElementById('hud');
  const t0 = performance.now();
  const stage = new L.rf(hud, w, h, t);
  const built = performance.now() - t0;
  const still = [{ x: 0, y: 0 }, { x: 0, y: 0 }];
  const t1 = performance.now();
  L.vx(stage, t, 0, false, still);
  const gl = L.ec().gl.getContext(); gl.finish();
  const first = performance.now() - t1;
  for (let f = 0; f < steps; f++) {
    if (L.Ss(t)) L.va(t) ? L.S3(t, 1) : L.$g(t, t.draft[0]);
    stage.beforeStep(t);
    const near = [...t.enemies].sort((a, b) => L.be(a, t.hero) - L.be(b, t.hero))[0];
    const a = near ? Math.atan2(near.y - t.hero.y, near.x - t.hero.x) : 0;
    L.Fg(t, { x: Math.cos(a) * .8, y: Math.sin(a) * .8, action: f % 11 ? undefined : 'cut' }, { x: Math.cos(a), y: Math.sin(a), action: f % 23 ? undefined : 'cut' });
    t.events.length = 0;
  }
  stage.fraction = 1;
  const t2 = performance.now();
  for (let i = 0; i < 3; i++) L.vx(stage, t, 1 / 60, false, still);
  gl.finish();
  window.done = { built, first, three: performance.now() - t2, info: L.ec().gl.info.render, error: gl.getError(), hud: [hud.width, hud.height], size: [L.ec().canvas.width, L.ec().canvas.height] };
  window.grab = () => { L.vx(stage, t, 1 / 60, false, still); const c = document.createElement('canvas'); c.width = L.ec().canvas.width; c.height = L.ec().canvas.height; const g = c.getContext('2d'); g.drawImage(L.ec().canvas, 0, 0); return c.toDataURL('image/jpeg', .9); };
  return window.done;
};
