// Demo page for one package: the puppet show with only that package's views, stand-ins for the rest. Not in the game package.
// In the console or with  cli.mjs shot ... --run "<js>"  :
//   __demo.open({ map: 'the-ferry', clerks: 8, phase: 'open', mode: 'rival', busy: false })     __demo.play('timber')     __demo.look(9, 6, 1.6)     __demo.follow(0)
//   __demo.stats()  draw calls and triangles
import { createDemo } from './demo.js';
import { blockout, pawns } from './blockout.js';
import { createScene3 } from '../view/scene.js';

/**
 * @param {{world?:Function, people?:Function, fx?:Function, director?:Function, ui?:(o:any)=>any}} views factories of the package under test
 * @param {object} [start] options of createDemo
 */
export function mountDemo(root, game, views, start = {}) {
  root.classList.add('sc-root');
  const scene3 = createScene3(root);
  let demo = null, parts = [], watch = { id: 0 };
  function open(o = {}) {
    for (const p of parts) p.dispose?.();
    demo = createDemo({ ...start, ...o });
    demo.update(0.05);
    const at = { scene3, model: demo.model, demo, game, net: demo.net };
    const greybox = () => { const b = blockout(scene3, demo.model.layout); return { update() {}, dispose: b.dispose }; };
    parts = [(views.world ?? greybox)(at), (views.people ?? (() => pawns(scene3, demo.model)))(at), views.fx?.(at), views.director?.(at)].filter(Boolean);
    if (views.ui) parts.push(views.ui({ ...at, people: parts[1] }));
    scene3.setBounds(demo.model.layout);
    scene3.snap();
    return demo;
  }
  open();
  scene3.frame((dt, time) => {
    demo.update(dt);
    const c = watch.id === undefined ? watch : demo.model.clerks.get(watch.id);
    if (c && !views.director) scene3.target.set(c.x, 0, c.z);
    for (const p of parts) p.update?.(dt, views.director && p === parts[3] ? 'play' : time);
  });
  window.__demo = {
    open: (o) => void open(o), play: (...a) => demo.play(...a), look: (x, z, zoom = 1) => ((watch = { x, z }), scene3.setZoom(zoom)), follow: (id) => ((watch = { id }), scene3.setZoom(1)),
    stats: () => scene3.gfx.stats(), scene3, get demo() { return demo; }, get parts() { return parts; },
  };
  return { ...scene3.quality.handlers, viewport: (v) => parts.forEach((p) => p.viewport?.(v)), focus: (a) => parts.forEach((p) => p.focus?.(a)), dispose: () => (parts.forEach((p) => p.dispose?.()), scene3.dispose()) };
}
