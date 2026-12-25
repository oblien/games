// The same scene twice: once with the untouched lift, once with the split modules of the game folder.
import * as L from '../posljednji-junak-3d/lift/entry.mjs';
import { GameView, drawFrame } from '/home/games/online/games/posljednji-junak-3d/src/view/frame.js';
import { theStage } from '/home/games/online/games/posljednji-junak-3d/src/view/engine/stage.js';
window.boot = async (id, w, h) => {
  L.Vo(); L.DM(); L.Lx();
  const pictures = [], numbers = [];
  for (const mode of ['lift', 'split']) {
    document.body.innerHTML = '<div style="position:absolute;inset:0"><canvas id=hud style="position:absolute;inset:0;width:100%;height:100%"></canvas></div>';
    const hud = document.getElementById('hud');
    const book = L.Ug(); book.stars.fill(3); book.joined = true;
    const t = L.i1(book, 'campaign', id, false, 77);
    const still = [{ x: 0, y: 0 }, { x: 0, y: 0 }];
    const V = mode === 'lift' ? L.rf : GameView, draw = mode === 'lift' ? L.vx : drawFrame, stage = mode === 'lift' ? L.ec() : theStage();
    const t0 = performance.now();
    const view = new V(hud, w, h, t);
    const built = performance.now() - t0;
    draw(view, t, 0, false, still);
    view.fraction = 1;
    draw(view, t, 0, false, still);
    const gl = stage.gl.getContext();
    let vertices = 0; stage.scene.traverse((o) => { vertices += o.geometry?.attributes?.position?.count ?? 0; });
    const c = document.createElement('canvas'); c.width = stage.canvas.width; c.height = stage.canvas.height;
    const g = c.getContext('2d'); g.drawImage(stage.canvas, 0, 0);
    pictures.push([c, g.getImageData(0, 0, c.width, c.height).data]);
    const list = []; stage.scene.traverse((o) => { if (o.geometry) list.push(o.geometry.attributes.position?.count ?? 0); }); (window.lists ??= []).push(list);
    numbers.push({ mode, built: Math.round(built), vertices, error: gl.getError() });
  }
  const [a, b] = pictures.map((p) => p[1]);
  let differing = 0, worst = 0;
  for (let i = 0; i < a.length; i += 4) { const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); if (d > 2) differing++; worst = Math.max(worst, d); }
  const d = document.createElement('canvas'); d.width = pictures[0][0].width; d.height = pictures[0][0].height * 2; const dg = d.getContext('2d');
  dg.drawImage(pictures[0][0], 0, 0); const im = dg.createImageData(d.width, pictures[0][0].height);
  for (let i = 0; i < a.length; i += 4) { const e = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); im.data[i] = im.data[i + 1] = im.data[i + 2] = Math.min(255, e * 4); im.data[i + 3] = 255; }
  dg.putImageData(im, 0, pictures[0][0].height);
  window.grab = () => d.toDataURL('image/jpeg', .85);
  const [p, q] = window.lists; const odd = []; for (let i = 0; i < Math.max(p.length, q.length); i++) if (p[i] !== q[i]) odd.push([i, p[i], q[i]]);
  return { odd: odd.slice(0, 20), counts: [p.length, q.length], numbers, pixels: a.length / 4, differing, worst };
};
