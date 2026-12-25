// node look.mjs <map> <out.jpg> [half] [x] [z] : the static store painted by the software renderer
import sharp from '/home/games/node_modules/sharp/lib/index.js';
import * as THREE from '/home/games/node_modules/three/build/three.module.js';
const base = '/home/games/online/games/store-clerk/src/';
const { getLayout, slotSpot } = await import(base + 'sim/layout.js');
const { themeOf } = await import(base + 'view/world/themes.js');
const { createAtlas } = await import(base + 'view/world/atlas.js');
const { buildStore } = await import(base + 'view/world/store.js');
const { createShape } = await import(base + 'view/world/kit.js');
const shapes = await import(base + 'view/world/shapes.js');
const { createGround, slabGeometry } = await import(base + 'view/world/floor.js');
const { goodsGeometry } = await import(base + 'view/world/goods.js');
const { raster } = await import(base + 'view/world/raster.js');
const outside = await import(base + 'view/world/outside.js').catch((e) => (console.log('no outside', e.message), null));
const [map = 'corner-shop', file, half = 8, lx, lz, W = 1400, H = 900] = process.argv.slice(2);
const L = getLayout(map), theme = themeOf(L), atlas = createAtlas();
const t0 = performance.now();
const built = buildStore(L, theme, atlas);
const ground = createGround(L, theme);
const slab = slabGeometry(ground, theme, built.solid);
outside?.buildOutside?.(L, theme, atlas, built, ground);
console.log(map, 'solid', built.solid.count, 'v', built.solid.triangles, 't, glass', built.glass.triangles, 'glow', built.glow.triangles, 'ms', Math.round(performance.now() - t0), 'pics', atlas.jobs.length);
const P = [], N = [], K = [], I = [];
const add = (g, m) => {
  const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, f = P.length / 3, v = new THREE.Vector3(), nm = m && new THREE.Matrix3().getNormalMatrix(m);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); if (m) v.applyMatrix4(m); P.push(v.x, v.y, v.z);
    v.fromBufferAttribute(n, i); if (m) v.applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z);
    c ? K.push(c.getX(i), c.getY(i), c.getZ(i)) : K.push(...floorColor(p.getX(i), p.getZ(i)));
  }
  for (let i = 0; i < g.index.count; i++) I.push(f + g.index.getX(i));
};
const floorColor = () => [0.9, 0.78, 0.62];
add(slab);
const tiles = createShape();
for (let z = 1; z < L.d - 1; z++) for (let x = 1; x < L.w - 1; x++) { const k = (x + z) & 1 ? theme.tiles[0] : theme.tiles[1]; tiles.box(x + 0.5, 0.001, z + 0.5, 1, 0.004, 1, k, 0.001); }
add(tiles.geometry()); add(built.solid.geometry()); if (built.glow.count) add(built.glow.geometry());
const shelf = shapes.shelfGeometry(), Y = new THREE.Vector3(0, 1, 0);
let goods = 0;
for (const r of L.racks) {
  const yaw = r.axis === 'x' ? 0 : Math.PI / 2;
  if (r.kind === 'shelf') add(shelf, new THREE.Matrix4().makeRotationY(yaw).setPosition(r.x, 0, r.z));
  for (let i = 0; i < 9; i++) { const q = slotSpot(r, i), g = goodsGeometry(r.good); goods += g.index.count / 3; add(g, new THREE.Matrix4().makeRotationY(yaw).setPosition(r.x + q.x, q.y, r.z + q.z)); }
}
for (const p of L.pallets) for (let k = 0; k < 3; k++) add(goodsGeometry(11, L.racks[(p.i + k) % L.racks.length].good), new THREE.Matrix4().makeRotationY(((p.i * 7 + k * 3) % 5 - 2) * 0.06).setPosition(p.x, 0.14 + k * 0.5, p.z));
const cart = shapes.cartGeometry(); for (const c of L.carts) add(cart, new THREE.Matrix4().makeRotationY(Math.PI).setPosition(c.x, 0, c.z));
console.log('shelf', shelf.index.count / 3, 'cart', cart.index.count / 3, 'goods', goods);
const k = 2, pic = raster({ position: P, normal: N, color: K, index: I }, { width: W * k, height: H * k, from: [1, Math.SQRT2, 1], look: [Number(lx ?? L.w / 2), 0, Number(lz ?? L.d / 2)], half: Number(half) });
const bg = theme.backdrop;
await sharp(Buffer.from(pic.data), { raw: { width: W * k, height: H * k, channels: 4 } }).resize(W, H).flatten({ background: bg }).jpeg({ quality: 88 }).toFile(file);
