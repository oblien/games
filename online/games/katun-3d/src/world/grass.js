// WORLD. Everything thin that moves in the wind: grass, flowers, the hay meadows, and the tracks that feet leave in them.
// Grass and flowers are one strip of instances that follows the camera and wraps around it (SCATTER in engine/shaders.js):
// one draw call each, always as dense as the quality level allows, planted by the numbers of field.js.
import { DataTexture, HalfFloatType, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, Mesh, NearestFilter, RedFormat, RGBAFormat, Sphere, Vector3, Vector4 } from 'three';
import { FINISH, lcg, MeshBuilder, TAU } from '../engine/kit.js';
import { clamp01, LAND, lerp, TREAD } from './field.js';

/** Most tufts and flowers at full quality */
const MANY = { grass: [15000, 9500], flowers: [2600, 1500] };
const rgb = (hex) => new Vector3(((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255);
/** Petals of each season, four kinds */
const PETALS = [
  [0xfff6d8, 0xffe14d, 0xf090b4, 0xb79bf0], // Spring: daisies, primroses, cherry pink, crocus
  [0xfdf3e0, 0xe5533d, 0x5c7de0, 0xf6cf45], // Summer: daisies, poppies, cornflowers, arnica
  [0xc07ae0, 0xe07a3a, 0xf0d9a0, 0x9a5bd0], // Autumn: saffron, fallen leaves
  [0xffffff, 0xe8f2ff, 0xffffff, 0xd8e6f4], // Winter: ice flowers
].map((row) => row.map(rgb));

/** A brush stroke: thin at the root, wide in the middle, pointed. g: brightness, b: how much the tip shines */
function blade(b, a, lean, high, wide, root = 0.24, tip = 0.66) {
  const dx = Math.cos(a), dz = Math.sin(a), px = -dz * wide, pz = dx * wide, at = (t, s) => [dx * lean * t * t + px * s, high * t, dz * lean * t * t + pz * s];
  const col = (g, shine) => (0x80 << 16) | (Math.round(g * 255) << 8) | Math.round(shine * 255);
  const r0 = b.vertex(at(0, 0), col(root, 0), [0, 1, 0]), l = b.vertex(at(0.5, 1), col(lerp(root, tip, 0.6), 0.1), [0, 1, 0]), r = b.vertex(at(0.5, -1), col(lerp(root, tip, 0.5), 0.05), [0, 1, 0]), t = b.vertex(at(1, 0), col(tip, 1), [0, 1, 0]);
  b.faces.push(r0, l, r, l, t, r);
}
function tuft() {
  const b = new MeshBuilder();
  b.finish = FINISH.turf;
  for (const [a, lean, high, wide] of [[0.3, 0.2, 0.5, 0.055], [2.5, 0.26, 0.42, 0.06], [4.4, 0.24, 0.46, 0.055], [5.6, 0.36, 0.3, 0.05]]) blade(b, a, lean, high, wide);
  return b;
}
function flower() {
  const b = new MeshBuilder(), y = 0.4, r = 0.13;
  b.finish = FINISH.turf;
  b.tri([-0.018, 0, 0], [0.018, 0, 0], [0.02, y, 0.01], 0x803800, 0x803800, 0x806000);
  blade(b, 2, 0.16, 0.2, 0.035);
  b.finish = FINISH.petal;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU, p = (o, q, h) => [0.02 + Math.cos(a + o) * q, y + h, 0.01 + Math.sin(a + o) * q];
    b.tri(p(0, 0.01, 0), p(-0.5, r, 0.035), p(0.5, r, 0.035), 0x005000, 0x008c00, 0x007800);
  }
  return b;
}
/** Tall hay with ears. One metre high, the shader scales it. */
function bunch() {
  const b = new MeshBuilder(), rand = lcg(12);
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05 + rand() * 0.6, lean = 0.12 + rand() * 0.26, high = 0.72 + rand() * 0.28;
    b.finish = FINISH.turf;
    blade(b, a, lean, high, 0.032 + rand() * 0.012, 0.2, 0.6);
    if (i % 2) continue;
    const x = Math.cos(a) * lean, z = Math.sin(a) * lean;
    b.finish = FINISH.ears;
    b.tri([x - 0.045, high - 0.2, z], [x + 0.045, high - 0.2, z + 0.01], [x * 1.2, high + 0.1, z * 1.2], 0x005a00, 0x006a00, 0x00a000);
    b.tri([x, high - 0.2, z - 0.045], [x + 0.01, high - 0.2, z + 0.045], [x * 1.2, high + 0.1, z * 1.2], 0x005a00, 0x007000, 0x00a000);
  }
  return b;
}
function spread(ink, builder, kind, seats, defines, uniforms) {
  const source = builder.geometry(), g = new InstancedBufferGeometry();
  g.setIndex(source.index);
  for (const [name, a] of Object.entries(source.attributes)) g.setAttribute(name, a);
  g.setAttribute('seat', new InstancedBufferAttribute(seats, 4));
  g.instanceCount = seats.length / 4;
  const mesh = new Mesh(g, ink.material(kind, { defines, uniforms }));
  mesh.frustumCulled = false;
  return mesh;
}

/** @param {import('../engine/ink.js').Ink} ink */
export function createGrass(ink) {
  const phone = ink.phone ? 1 : 0, rand = lcg(77), u = ink.uniforms;
  const land = new DataTexture(new Uint16Array(LAND.cols * LAND.rows * 4), LAND.cols, LAND.rows, RGBAFormat, HalfFloatType);
  land.minFilter = land.magFilter = LinearFilter;
  const tread = new Uint8Array(TREAD.cols * TREAD.rows), treadMap = new DataTexture(tread, TREAD.cols, TREAD.rows, RedFormat);
  treadMap.minFilter = treadMap.magFilter = LinearFilter;
  treadMap.needsUpdate = true;
  const cut = new Uint8Array(32 * 16), mownMap = new DataTexture(cut, 32, 16, RedFormat);
  mownMap.minFilter = mownMap.magFilter = NearestFilter;
  mownMap.needsUpdate = true;
  u.landMap.value = land;
  u.treadMap.value = treadMap;
  const strip = { value: new Vector4(0, 0, 44, 30) }, sprout = { value: new Vector4(1, 1, 1, 0) }, bloom = { value: new Vector4(1, 1, 1, 0) }, petals = { value: PETALS[0].map((c) => c.clone()) }, crop = { value: new Vector4(0.5, 0, 0, 0) };
  const seats = (n) => Float32Array.from({ length: n * 4 }, () => rand());
  const grass = spread(ink, tuft(), 'leaf', seats(MANY.grass[phone]), { SCATTER: 1 }, { patchBox: strip, sprout, petals });
  const flowers = spread(ink, flower(), 'leaf', seats(MANY.flowers[phone]), { SCATTER: 1, FLOWER: 1 }, { patchBox: strip, sprout: bloom, petals });
  const fields = [];
  const cropMaterial = ink.material('leaf', { defines: { CROP: 1 }, uniforms: { patchBox: strip, sprout, petals, crop, mownMap: { value: mownMap } } });
  for (const m of [grass, flowers]) {
    m.name = 'keep';
    ink.env.add(m);
  }
  let scatter = 1, rev = -1, last = null, wanted = null, moving = false, fadeRow = 0, box = '';
  const steps = new Map();

  return {
    grass, flowers, fields, treadMap,
    /** New map: plant everything */
    plant(field) {
      land.image.data.set(field.bake());
      land.needsUpdate = true;
      for (const mesh of fields.splice(0)) {
        ink.env.remove(mesh);
        mesh.geometry.dispose();
      }
      const base = bunch(), at = {};
      let first = 0;
      for (const m of field.map.meadows) {
        const many = m.cols * m.rows, per = ink.phone ? 7 : 11, list = new Float32Array(many * per * 4);
        for (let i = 0, o = 0; i < many; i++) {
          field.ground.cell(first + i, at);
          for (let k = 0; k < per; k++, o += 4) {
            const gx = (k % 3) / 3 - 0.33, gz = Math.floor(k / 3) / Math.ceil(per / 3) - 0.36;
            list.set([at.x + (gx + (rand() - 0.5) * 0.3) * m.cell, at.z + (gz + (rand() - 0.5) * 0.3) * m.cell, first + i, rand()], o);
          }
        }
        const mesh = spread(ink, base, 'leaf', list, { CROP: 1 }, {});
        mesh.material.dispose();
        mesh.material = cropMaterial;
        // the geometry sits at the origin, the seats decide: give the camera a sphere it can cull
        mesh.frustumCulled = true;
        mesh.geometry.boundingSphere = new Sphere(new Vector3(m.x, field.height(m.x, m.z) + 0.4, m.z), Math.hypot(m.cols, m.rows) * m.cell * 0.5 + 1.2);
        mesh.name = 'keep';
        ink.env.add(mesh);
        fields.push(mesh);
        first += many;
      }
      tread.fill(0);
      steps.clear();
      rev = -1;
    },
    /** @param {number} season @param {number} k 0..1 how far the season wipe is */
    season(season, k = 1) {
      PETALS[season].forEach((c, i) => petals.value[i].lerp(c, k >= 1 ? 1 : 0.12));
    },
    /** @param {import('../net/client.js').View} view @param {{x:number,z:number,w:number,d:number}} area what the camera sees */
    update(view, dt, area, look) {
      strip.value.set(area.x, area.z, area.w, area.d);
      const key = Math.round(area.w) + ':' + Math.round(area.d);
      if (key !== box) box = key;
      // As many tufts per square metre as the strip can feed
      const thick = Math.min(1.25, (grass.geometry.instanceCount / (area.w * area.d)) / 7.5), wide = Math.min(1.5, Math.max(1, 1 / Math.sqrt(Math.max(0.3, thick))));
      sprout.value.set(look.grass, look.size * wide, look.tall, 0);
      bloom.value.set(look.flowers, 1.15 * Math.min(1.3, wide), 1, 0);
      crop.value.set(look.crop, look.gold, 0, 0);
      // Mown cells fall over a quarter of a second
      if (view.mownRev !== rev || view.mown !== last) {
        rev = view.mownRev;
        last = wanted = view.mown;
        moving = true;
      }
      if (moving) {
        moving = false;
        const step = Math.max(8, dt * 900);
        for (let i = 0; i < cut.length; i++) {
          const goal = wanted?.[i] ? 255 : 0, d = goal - cut[i];
          if (!d) continue;
          cut[i] = Math.abs(d) <= step ? goal : cut[i] + Math.sign(d) * step;
          if (cut[i] !== goal) moving = true;
        }
        mownMap.needsUpdate = true;
      }
      // Feet: press the grass (or the snow) down where somebody walks, let it rise again row by row
      const fade = view.el.snow > 0.5 ? 1 : 3, rows = 8;
      for (let r = 0; r < rows; r++) {
        const from = ((fadeRow + r) % TREAD.rows) * TREAD.cols;
        for (let i = from; i < from + TREAD.cols; i++) if (tread[i]) tread[i] = tread[i] > fade ? tread[i] - fade : 0;
      }
      fadeRow = (fadeRow + rows) % TREAD.rows;
      const walk = (id, row, r, force) => {
        if (row.up > 0.25) return;
        const old = steps.get(id);
        if (!old) return void steps.set(id, { x: row.x, z: row.z });
        const dx = row.x - old.x, dz = row.z - old.z, d = Math.hypot(dx, dz);
        if (d < 0.14) return;
        if (d < 3) for (let t = 0.12; t <= d; t += 0.2) this.press(old.x + (dx / d) * t, old.z + (dz / d) * t, r, force);
        old.x = row.x;
        old.z = row.z;
      };
      for (const [id, b] of view.bodies) walk(id, b, 0.34, 230);
      for (const [id, a] of view.animals) if (a.mode !== 'carried') walk(100 + id, a, 0.26, 150);
      for (const [id, w] of view.beasts) walk(200 + id, w, 0.4, 230);
      for (const [id, i] of view.items) if (i.kind === 'wheel' && i.move) walk(300 + id, i, 0.24, 255);
      treadMap.needsUpdate = true;
    },
    /** Press the ground cover down around a point */
    press(x, z, r, force = 200) {
      const cx = ((x - TREAD.x0) / TREAD.width) * TREAD.cols - 0.5, cz = ((z - TREAD.z0) / TREAD.depth) * TREAD.rows - 0.5, n = (r / TREAD.width) * TREAD.cols;
      for (let j = Math.max(0, Math.ceil(cz - n)); j <= Math.min(TREAD.rows - 1, cz + n); j++)
        for (let i = Math.max(0, Math.ceil(cx - n)); i <= Math.min(TREAD.cols - 1, cx + n); i++) {
          const v = force * clamp01(1.3 - Math.hypot(i - cx, j - cz) / n), o = j * TREAD.cols + i;
          if (v > tread[o]) tread[o] = v;
        }
    },
    quality(q) {
      scatter = q.scatter ?? 1;
      grass.geometry.instanceCount = Math.round(MANY.grass[phone] * scatter);
      flowers.geometry.instanceCount = Math.round(MANY.flowers[phone] * scatter);
      grass.visible = scatter > 0.05;
    },
  };
}
