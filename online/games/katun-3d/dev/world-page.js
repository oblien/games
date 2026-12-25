// The page behind dev/world-look.mjs. Draws staged moments into one contact sheet. Events can be fired a moment before the picture.
import { createWorld } from '../src/world/world.js';
import { createActors } from 'katun-figures';
import { createFx } from '../src/fx/fx.js';
import { createPuppet } from '../src/dev/puppet.js';

const [W, H, COLS, PHONE] = window.__sheet;
let world, actors, fx, sheet, pen, n = 0;
/** What an event looks like when nobody says more */
function sample(name, view, p, extra) {
  const me = view.me ?? { x: 0, z: 0, yaw: 0, id: 0 }, x = p?.[0] ?? me.x, z = p?.[1] ?? me.z, other = [...view.bodies.keys()].find((id) => id !== me.id) ?? 0;
  const base = { b: me.id, t: me.id, x, z, yaw: me.yaw, h: 0, p: 0, n: 4, k: 'hay', why: 'shove', far: 2.6, a: 0, from: -1, id: 0, left: 1, open: true, total: 3, logs: 3, big: true, what: 'hit' };
  return { ...base, ...(name === 'hit' ? { b: other } : {}), ...extra };
}
window.__world = {
  ready: false, get world() { return world; }, get fx() { return fx; },
  /** o: scene, shot, seconds, at, look (distance), me, fire: [[seconds before the picture, name, extra, at]], label, do */
  draw(o) {
    if (!world) {
      world = createWorld(document.body, { phone: PHONE });
      world.fit(W, H);
      actors = createActors(world);
      fx = createFx(world);
      sheet = document.createElement('canvas');
      pen = sheet.getContext('2d', { willReadFrequently: true });
    }
    const show = createPuppet(o.scene, o), { gpu } = world.ink, length = o.seconds ?? 1.5, fire = [...(o.fire ?? [])].sort((a, b) => b[0] - a[0]);
    show.view.myId = o.me ?? 0;
    if (o.el) for (const [k, v] of Object.entries(o.el)) show.match[k] = v;
    world.camera.shot = o.shot ?? null;
    let view, slow = 0, frames = 0, ms = 0;
    for (let t = 0; t < length - 1e-6; t += 1 / 30) {
      view = show.frame(1 / 30);
      if (o.at) view.me = { ...view.me, x: o.at[0], z: o.at[1], yaw: o.at[2] ?? 0 };
      if (o.at && view.bodies.has(view.myId)) view.bodies.set(view.myId, view.me);
      const t0 = performance.now();
      world.update(view, 1 / 30);
      for (const [name, data] of show.events()) (actors.event(name, data, view), fx.event(name, data, view));
      while (fire.length && length - t <= fire[0][0] + 1 / 60) {
        const [, name, extra, at] = fire.shift(), data = sample(name, view, at, extra);
        actors.event(name, data, view);
        fx.event(name, data, view);
      }
      const t1 = performance.now();
      actors.update(view, 1 / 30);
      const t2 = performance.now();
      fx.update(view, 1 / 30);
      const own = performance.now() - t2 + t1 - t0;
      if (frames++ > 3) (ms += own, slow = Math.max(slow, own));
    }
    if (o.look) {
      const c = world.ink.camera, p = view.me ?? { x: 0, z: 0 }, [d, pitch = 0.5, yaw = 0] = [].concat(o.look), y = view.ground.height(p.x, p.z) + 0.9;
      c.position.set(p.x + Math.sin(yaw) * Math.cos(pitch) * d, y + Math.sin(pitch) * d, p.z + Math.cos(yaw) * Math.cos(pitch) * d);
      c.lookAt(p.x, y, p.z);
    }
    world.render(1 / 60);
    const first = { ...gpu.info.render };
    // the second frame does not redraw the still shadow map: that is what a player pays most of the time
    if (o.twice) world.render(1 / 60);
    const usual = gpu.info.render;
    gpu.getContext().finish();
    const rows = Math.floor(n / COLS) + 1;
    if (sheet.height < rows * H || !sheet.width) {
      const old = sheet.width ? pen.getImageData(0, 0, sheet.width, sheet.height) : null;
      sheet.width = W * COLS;
      sheet.height = rows * H;
      if (old) pen.putImageData(old, 0, 0);
    }
    const cx = (n % COLS) * W, cy = (rows - 1) * H;
    pen.drawImage(world.canvas, cx, cy, W, H);
    pen.fillStyle = '#0008';
    pen.fillRect(cx, cy, 8 + o.label.length * 7, 18);
    pen.fillStyle = '#fff';
    pen.font = '12px monospace';
    pen.fillText(o.label, cx + 4, cy + 13);
    n++;
    return { calls: first.calls, triangles: first.triangles, usual: [usual.calls, usual.triangles], programs: gpu.info.programs.length, geometries: gpu.info.memory.geometries, js: +(ms / Math.max(1, frames - 4)).toFixed(2), worst: +slow.toFixed(1), fx: fx.count?.() ?? 0 };
  },
  sheet(end) {
    const url = sheet.toDataURL('image/jpeg', 0.88);
    if (end) n = sheet.width = sheet.height = 0;
    return url;
  },
};
window.__world.ready = true;
