// The store on the screen. Builds a map once, then moves what moves: goods, shelves, tills, doors, carts, puddles, the street.
//   still parts   store.js floor.js outside.js, one mesh per material       pictures   atlas.js
//   many copies   pools.js, filled every frame by racks.js and loose.js     looks      themes.js, shapes.js, goods.js
//   materials     paints.js, shared by all stores of a session              lights     torches.js
import * as THREE from 'three';
import { BIGS, GOODS, THING } from '../../data/goods.js';
import { createShape } from './kit.js';
import { createAtlas } from './atlas.js';
import { createDoors } from './doors.js';
import { createGround, slabGeometry } from './floor.js';
import { buildStore } from './store.js';
import { buildOutside, createOutside } from './outside.js';
import { createRacks } from './racks.js';
import { createLoose } from './loose.js';
import { createMarks } from './marks.js';
import { createPaints } from './paints.js';
import { createPool, squareGeometry } from './pools.js';
import { bigGeometry, cartGeometry } from './shapes.js';
import { boxSheet, goodsGeometry, goodsMaterial } from './goods.js';
import { themeOf } from './themes.js';
import { createTorches } from './torches.js';

/** How many copies of a thing may be seen at once: shelves, floor, belts and carts together */
const MANY = 130, SOME = 48;

/**
 * Reads model.layout, racks, tills, pallets, carts, bigs, spills, items (only the ones nobody holds), env. Rebuilds itself when model.map changes.
 * @param {{scene3:any, model:any}} o
 */
export function createWorldView({ scene3, model }) {
  const paints = createPaints();
  let map = '', store = null, warm = Promise.resolve(), waiting = [];
  function open() {
    const old = store;
    map = model.map;
    store = createStore(scene3, model, paints);
    old?.dispose(); // after the new one, so that nothing they share is thrown away in between
    scene3.setTheme?.(store.theme);
    scene3.setBounds(model.layout);
    scene3.snap();
    const mine = store;
    warm = Promise.resolve(scene3.gfx.warmup?.(scene3.scene, scene3.camera)).catch(() => {});
    warm.then(() => mine === store && waiting.splice(0).forEach((f) => f()));
    // fonts of the interface arrive a little later on the first visit: paint the pictures again
    const fonts = globalThis.document?.fonts;
    if (fonts && !(fonts.check('60px "Bagel Fat One"') && fonts.check('600 20px Fredoka'))) Promise.all([fonts.load('60px "Bagel Fat One"', 'EXIT'), fonts.load('600 20px Fredoka', 'exit')]).then(() => mine === store && mine.repaint(), () => {});
  }
  return {
    update(dt, time) {
      if (!model.ready) return;
      if (map !== model.map) open();
      store.update(dt, time);
    },
    /** Resolves when everything of the current map is on the graphics card, for the loading bar and the shift card */
    ready: () => (store && map === model.map ? warm : new Promise((done) => waiting.push(done))),
    dispose() {
      store?.dispose();
      store = null;
      map = '';
      paints.dispose();
    },
    /** For tests: what was built */
    get store() {
      return store;
    },
  };
}

/** One map. Everything made here is thrown away by dispose(), except the paints */
export function createStore(scene3, model, paints) {
  const { scene } = scene3, L = model.layout, theme = themeOf(L), group = new THREE.Group(), trash = [], own = (x) => (trash.push(x), x);
  group.name = 'store ' + L.id;
  scene.add(group);
  const caps = scene3.gfx.renderer?.capabilities, limit = caps?.maxTextureSize ?? 4096, phone = scene3.phone;
  const atlas = createAtlas(2048, L.racks.length > 11 || L.teams === 2 ? 2048 : 1024), ground = createGround(L, theme, { density: Math.min(phone ? 58 : 84, limit / (L.w + 8)) });

  // ------------------------------------------------------------ still parts
  const built = buildStore(L, theme, atlas), top = slabGeometry(ground, theme, built.solid);
  buildOutside(L, theme, atlas, built, ground);
  const still = (geometry, material, set) => { own(geometry); const mesh = Object.assign(new THREE.Mesh(geometry, material), set); mesh.matrixAutoUpdate = false; group.add(mesh); return mesh; };
  paints.solid.map = paints.paper.map = atlas.texture;
  still(built.solid.geometry({ uv: true }), paints.solid, { castShadow: true, receiveShadow: true });
  const paint = own(ground.canvas ? new THREE.CanvasTexture(ground.canvas) : new THREE.Texture());
  (paint.colorSpace = THREE.SRGBColorSpace), (paint.anisotropy = Math.min(8, caps?.getMaxAnisotropy?.() ?? 1));
  (paints.floor.map = paint), (paints.floor.roughness = theme.floor === 'deck' ? 0.75 : 0.42);
  still(top, paints.floor, { receiveShadow: true });
  if (built.glass.count) still(built.glass.geometry({ uv: false }), paints.glass, { renderOrder: 5 });
  if (built.glow.count) still(built.glow.geometry({ uv: false }), paints.glow, {});

  // ------------------------------------------------------------ pools
  const square = own(squareGeometry()), cube = createShape(), sheet = boxSheet();
  cube.box(0, 0, 0, 1, 1, 1, '#ffffff', 0.04);
  const block = own(cube.geometry({ uv: false })), drop = own(new THREE.SphereGeometry(1, 12, 8));
  paints.boxes.map = sheet.texture;
  const pools = {
    soft: createPool(group, square, paints.soft, 160, { extra: 'aBox', order: 1 }),
    movers: createPool(group, block, paints.plain, 90, { color: true, receive: true, shadow: true }),
    boxes: createPool(group, sheet.geometry, paints.boxes, 64, { extra: 'aCell', receive: true, shadow: true }),
    carts: createPool(group, own(cartGeometry()), paints.plain, 10, { shadow: true, receive: true }),
    lamps: createPool(group, drop, paints.shine, 64, { color: true }),
    bars: createPool(group, block, paints.shine, 16, { color: true }),
    panes: createPool(group, block, paints.glass, 16, { order: 5 }),
    pool: createPool(group, square, paints.pool, 40, { color: true, order: 1 }),
  };
  const started = (p) => (p.begin(), p);
  // fridge, piano, cake, statue: made when the first one arrives
  const bigs = BIGS.map(() => null), big = (k) => (bigs[k] ??= started(createPool(group, own(bigGeometry(k)), paints.plain, 3, { shadow: true, receive: true })));
  // goods: one pool per kind, made when the first one shows up. Boxes of all products share one
  const kinds = new Map();
  const stock = {
    add(t, m, r = 1, g = 1, b = 1, a = 0) {
      if (t === THING.BOX) return pools.boxes.add(m, 1, 1, 1, sheet.cell(a));
      let p = kinds.get(t);
      if (!p) kinds.set(t, (p = started(createPool(group, goodsGeometry(t), goodsMaterial(), t < GOODS.length ? MANY : SOME, { receive: true, color: true }))));
      p.add(m, r, g, b);
    },
  };
  // puddles carry two colours, so they have their own small writer
  const splatPool = createPool(group, square, paints.splat, 16, { extra: 'aSplat', color: true, receive: true, order: 2 }), rims = new THREE.InstancedBufferAttribute(new Float32Array(16 * 3), 3);
  splatPool.mesh.geometry.setAttribute('aEdge', rims);
  let puddle = 0;
  const splats = {
    add(m, inner, edge, seed, wet, grow) {
      if (puddle >= 16) return;
      const a = rims.array, o = puddle * 3;
      if (Math.abs(a[o] - edge[0]) + Math.abs(a[o + 1] - edge[1]) + Math.abs(a[o + 2] - edge[2]) > 0.002) a.set(edge, o), (rims.needsUpdate = true);
      splatPool.add(m, inner[0], inner[1], inner[2], seed, wet, grow, 0);
      puddle++;
    },
  };

  const racks = createRacks({ group, layout: L, theme, atlas, model, stock, lamps: pools.lamps, soft: pools.soft, paints });
  const loose = createLoose({ layout: L, theme, model, stock, soft: pools.soft, movers: pools.movers, lamps: pools.lamps, bars: pools.bars, carts: pools.carts, big, splats, built });
  const outside = createOutside({ group, layout: L, theme, model, atlas, paints, ground, built, scene3, soft: pools.soft, boxes: pools.boxes, box: sheet.cell });
  const doors = createDoors({ layout: L, theme, model, built, pools });
  const marks = createMarks({ group, model, square, paints });
  const lights = createTorches({ group, model, scene3, layout: L, neon: paints.glow, pool: pools.pool, spots: built.pools });
  const repaint = () => (atlas.paint(), ground.paint(), (paint.needsUpdate = !!ground.canvas));
  repaint();

  const each = [...Object.values(pools), splatPool], parts = [racks, loose, doors, marks, outside, lights];
  return {
    group, theme, atlas, ground, built, racks, pools, kinds, repaint,
    update(dt, time) {
      paints.clock.value = time;
      for (const p of each) p.begin();
      for (const p of kinds.values()) p.begin();
      for (const p of bigs) p?.begin();
      puddle = 0;
      for (const part of parts) part.update(dt, time);
      for (const p of each) p.end();
      for (const p of kinds.values()) p.end();
      for (const p of bigs) p?.end();
    },
    dispose() {
      for (const part of parts) part.dispose();
      for (const p of each) p.dispose();
      for (const p of kinds.values()) p.dispose();
      for (const p of bigs) p?.dispose();
      atlas.dispose();
      for (const x of trash) x.dispose();
      group.removeFromParent();
    },
  };
}
