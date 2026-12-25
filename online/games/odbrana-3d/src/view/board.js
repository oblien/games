// The valley on screen: canvas, camera, light, scenery and everything the players need to aim. Owner: package "world".
// People, straw, buildings and effects are drawn by cast.js (package "actors") into the frame this file opens.
//
//   const board = createBoard(root, { reduced });
//   board.resize(width, height, insets);          CSS pixels, insets = parts covered by HUD and ONVO: { top, right, bottom, left }
//   board.show(battle, side);                     new battle or lobby scenery. side = whose village is at the left / at the bottom
//   board.paint({ battle, fraction, slot, select });   once per picture frame
//   board.events(list);                           battle.take()
import { $t, De, El, N, Nf, Ut, go } from './engine/core.js';
import { qh, tu, Yi, i4, eu, Fr, Qn, Jr, gs } from './engine/camera.js';
import { L4, M4, su } from './engine/land.js';
import { Fd, Jd } from './engine/figures.js';
import { E4 } from './engine/effects.js';
import { Lp } from './engine/units.js';
import { bp, fp } from './engine/towers.js';
import { createCast } from './cast.js';
import { DT, dist } from '../sim/math.js';
import { reach } from '../sim/forts.js';

let ready = false;
/** The original bundle sets its modules up lazily. Same order as its start-up. Nothing in ./engine works before this */
function boot() {
  if (ready) return;
  ready = true;
  for (const f of [El, Ut, Jd, Nf, eu, $t, i4, M4, bp, Lp, E4]) f();
}

/**
 * @typedef {object} Frame what cast.js draws into
 * @property {object} a camera atlas: at(p, height) -> [x, y, z] world, screen(p, height) -> { x, y } CSS px, direction(faceX, faceY) -> yaw, circle(ink, p, radius, colour, width, fill, dashed), u = px per map unit
 * @property {object} v renderer: put(key, matrix, builder) = one instance of a batch, sparks / dust / shadow.add(...), lamp, guard, contact, visible(x, y, z, radius), time
 * @property {object} ink 2D overlay: c = canvas context, line, circle, meter(x, y, width, share, colour, height), prompt, weather
 * @property {import('../sim/battle.js').Battle} battle @property {number} clock battle seconds with the fraction of the current step
 * @property {(unit:object) => {x:number,y:number}} place smooth position of a moving thing with x and y
 * @property {import('../sim/battle.js').Slot|null} slot me @property {number} side whose view it is @property {boolean} low simple picture (phone, weak GPU) @property {boolean} reduced no motion
 * @property {object} select what the player points at, see paint()
 *
 * @typedef {object} Select
 * @property {number} pad chosen pad or -1 @property {string|null} order 'aid' | 'slide' | 'rally' | 'skill' | 'shove' | 'bond' | null = plain @property {{x:number,y:number}|null} aim map point under the finger
 * @property {number} variant building to preview on the pad, -1 none @property {number} hover pad under the pointer, -1
 */
export function createBoard(root, { reduced = false } = {}) {
  boot();
  const box = document.createElement('div'), live = document.createElement('canvas');
  box.className = 'od-board';
  box.style.cssText = 'position:absolute;inset:0;overflow:hidden;touch-action:none';
  live.className = 'od-ink';
  live.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  box.append(live);
  root.append(box);
  const renderer = go(), cast = createCast({ reduced });
  let w = 0, h = 0, insets = { top: 0, right: 0, bottom: 0, left: 0 }, battle = null, side = 0, atlas = null, land = null, landKey = '', ink = null, last = performance.now();
  let samples = new Fd(), seenTick = -1, view = { zoom: 1, x: 0, y: 0 };

  function layout() {
    if (!w || !h || !battle) return;
    const field = battle.field;
    atlas = new tu(renderer, w, h, { ...insets, world: field.size, flip: side === 1 });
    const key = field.key + '/' + field.sites.length + '/' + side + '/' + atlas.portrait;
    if (key !== landKey) {
      land = new su(atlas, field);
      landKey = key;
    }
    renderer.mount(box, w, h, land, { ...L4(field), portrait: atlas.portrait }, land.walk, (r) => land.build(r));
    ink = new qh(live, renderer);
    camera();
  }
  function camera() {
    atlas?.frame(view.zoom, view.x, view.y);
  }
  /** Positions before the newest steps, so the picture can glide between two steps */
  function capture() {
    for (const u of battle.friends) samples.capture(u);
    for (const u of battle.enemies) samples.capture(u);
    for (const u of battle.actors) samples.capture(u);
    for (const u of battle.sheep) samples.capture(u);
  }
  function roads(f) {
    const { a, ink: k, battle: b } = f, c = k.c;
    for (const road of b.field.roads) {
      const p = a.screen(road.at(1)), q = a.screen(road.at(27)), s = N(a.u, 0.51, 1.72);
      c.save();
      c.translate(p.x, p.y);
      c.rotate(Math.atan2(q.y - p.y, q.x - p.x));
      c.scale(s, s);
      Yi(c, 'M-12 -13L12 0L-12 13L-6 0Z', '#942a1c', Jr, 5);
      Yi(c, 'M-12 -13L12 0L-12 13L-6 0Z', '#942a1c', '#ffc677', 1.56);
      c.restore();
    }
  }
  function pads(f) {
    const { a, v, ink: k, battle: b, select } = f, c = k.c;
    for (const [i, site] of b.field.sites.entries()) {
      const at = a.at(site);
      if (!v.visible(...at, 151)) continue;
      v.contact(...at, 37, 0.91, 0.62);
      if (b.bases[i]) continue;
      v.put('pad', De(...at), fp);
      if (site.side !== f.side || !f.slot) continue;
      const p = a.screen(site, 10), s = N(a.u, 0.63, 1.74);
      c.save();
      c.translate(p.x, p.y);
      c.scale(s, s * 0.87);
      if (select.order) c.globalAlpha = 0.44;
      if (a.u < 1.56) Yi(c, 'M-12 -3H-3V-12H3V-3H12V3H3V12H-3V3H-12Z', '#ffe0a0', '#351f15', 1.5);
      c.restore();
    }
  }
  function aim(f) {
    const { a, ink: k, battle: b, select, slot } = f, site = b.field.sites[select.pad], base = b.bases[select.pad];
    if (site) {
      const r = base ? reach(b, base.variant, base.level, base, base.fork, b.slots[base.owner], base) : reach(b, Math.max(0, select.variant), 1, site, -1, slot);
      a.circle(k, site, r, '#3526199f', 3);
      a.circle(k, site, r, Qn, 1.8, '#ffd8541c', true);
      a.circle(k, site, 44, Qn, 2.2, '#ffdb6920');
      if (base?.variant === 1) a.circle(k, base.flag, 26, Qn, 2, '#ffde8d29');
    }
    if (slot && slot.unit.hp > 0 && slot.unit.moving && dist(slot.unit, slot.unit.home) > 24) a.circle(k, slot.unit.home, 22, Qn, 2, '#ffde8d29');
    if (select.order && select.aim) a.circle(k, select.aim, select.order === 'slide' ? 108 : select.order === 'aid' ? 53 : 32, Fr, 2.61, '#52f8ee30');
  }

  return {
    element: box,
    cast,
    resize(width, height, covered = insets) {
      w = width;
      h = height;
      insets = covered;
      layout();
    },
    show(next, mySide = 0) {
      if (next === battle && mySide === side) return;
      battle = next;
      side = mySide;
      samples = new Fd();
      seenTick = -1;
      view = { zoom: 1, x: 0, y: 0 };
      cast.reset(battle);
      layout();
    },
    /** Battle events of this frame, for effects */
    events: (list) => battle && cast.events(list, battle),
    /** Call before match.frame() steps the battle, so that motion is smooth */
    before() {
      if (battle && battle.tick !== seenTick) {
        capture();
        seenTick = battle.tick;
      }
    },
    /** @param {{fraction:number, slot:object|null, select?:Partial<Select>, low?:boolean}} o */
    paint({ fraction, slot, select, low = false }) {
      if (!atlas || !battle || !renderer.available) return;
      const t = performance.now(), ms = Math.min(100, t - last);
      last = t;
      samples.fraction = fraction;
      const clock = Math.max(0, battle.time - (1 - fraction) * DT);
      /** @type {Frame} */
      const f = { a: atlas, v: renderer, ink, battle, clock, place: (u) => samples.at(u), slot, side, low, reduced, select: { pad: -1, order: null, aim: null, variant: -1, hover: -1, ...select } };
      atlas.start(reduced ? 0 : t / 1000, reduced);
      ink.reset();
      land.animate(renderer);
      roads(f);
      aim(f);
      pads(f);
      cast.draw(f);
      ink.weather(battle.field.weather === 'frost' ? 'snow' : battle.field.weather, t / 1000, reduced);
      renderer.end(ms / 1000);
    },
    /** CSS px <-> map */
    screen: (p, height = 0) => atlas?.screen(p, height) ?? { x: 0, y: 0 },
    world: (px) => atlas?.world(px) ?? { x: 0, y: 0 },
    /** What is under this point? Nearest first: { kind: 'sheep' | 'base' | 'pad' | 'hero' | 'purse', id, distance } */
    pick(px, reachPx = 30) {
      if (!atlas || !battle) return [];
      const out = [], add = (kind, id, p, height, bonus = 0) => {
        const q = atlas.screen(p, height), d = Math.sqrt((q.x - px.x) ** 2 + (q.y - px.y) ** 2) - bonus;
        if (d < reachPx) out.push({ kind, id, distance: d });
      };
      battle.field.sites.forEach((s, i) => add(battle.bases[i] ? 'base' : 'pad', i, s, battle.bases[i] ? 26 : 4, battle.bases[i] ? 10 : 4));
      for (const s of battle.sheep) if (s.state !== 'carried') add('sheep', s.id, s, 12, 4);
      for (const s of battle.slots) if (s.unit.hp > 0) add('hero', s.index, s.unit, 24, 0);
      for (const p of battle.purses) add('purse', p.id, p, 8, 2);
      return out.sort((x, y) => x.distance - y.distance);
    },
    /** zoom 1 = whole valley. x, y in CSS px */
    look(zoom, x = 0, y = 0) {
      const z = N(zoom, 1, 2.6), mx = (w * (z - 1)) / 2, my = (h * (z - 1)) / 2;
      view = { zoom: z, x: N(x, -mx, mx), y: N(y, -my, my) };
      camera();
      return view;
    },
    get view() {
      return view;
    },
    /** ONVO graphics settings: { resolution, fps, ... } */
    graphics(choice = {}) {
      void choice; // TODO world: resolution -> renderer.budget, low picture
    },
    get stats() {
      const i = renderer.gl.info.render;
      return { calls: i.calls, triangles: i.triangles, width: renderer.image.width, height: renderer.image.height, software: renderer.software };
    },
    renderer,
    dispose() {
      renderer.clear();
      box.remove();
    },
  };
}
export { gs };
