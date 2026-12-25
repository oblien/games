// Page for dev/shot.mjs: only the valley (board + cast) with a battle of bots, no room, no HUD.
import { createBoard } from '../src/view/board.js';
import { demoBattle } from '../src/net/demo.js';

window.open3d = (o) => {
  const root = document.createElement('div');
  document.body.replaceChildren(root);
  root.style.cssText = `position:absolute;left:0;top:0;width:${o.w}px;height:${o.h}px;overflow:hidden`;
  const demo = demoBattle(o.seed ?? 1, o.skip ?? 60, { mode: o.mode ?? 'feud', map: o.map ?? 0, side: o.side ?? 4 }), board = createBoard(root, {});
  board.renderer.budget.observe = () => false; // a software GPU must not lower the resolution
  board.renderer.budget.area = 9e5;
  board.resize(o.w, o.h, { top: 0, right: 0, bottom: 0, left: 0 });
  const t0 = performance.now();
  board.show(demo.battle, o.flip ? 1 : 0);
  if (o.zoom) board.look(o.zoom, o.x ?? 0, o.y ?? 0);
  const built = Math.round(performance.now() - t0);
  Object.assign(window, { demo, board });
  // code from --run can change the battle before the picture: demo.battle, board, battle
  if (o.run) new Function('battle', 'board', 'demo', o.run)(demo.battle, board, demo);
  return built;
};
window.picture = (o) => {
  const { board, demo } = window, g = board.renderer;
  g.gl.info.autoReset = false;
  g.gl.info.reset();
  window.__real = true;
  board.events(demo.battle.take());
  board.paint({ fraction: 1, slot: demo.battle.slots[o.flip ? 1 : 0] });
  const c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = o.w;
  c.height = o.h;
  x.drawImage(g.canvas, 0, 0, o.w, o.h);
  x.drawImage(document.querySelector('.od-ink'), 0, 0, o.w, o.h);
  window.__real = false;
  const b = demo.battle;
  return { url: c.toDataURL('image/jpeg', 0.9), calls: g.gl.info.render.calls, ktris: Math.round(g.gl.info.render.triangles / 1000), straw: b.enemies.length, friends: b.friends.length, buildings: b.bases.filter(Boolean).length, time: Math.round(b.time) };
};
window.ready = true;
