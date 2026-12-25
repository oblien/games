// node bakekit.mjs market village   geometry of a world's kit as one binary file, so the picture page does not have to build it
import { writeFileSync } from 'node:fs';
const S = '/home/games/online/games/rooftails/src/', W = import.meta.dirname + '/';
const { KINDS, COLORS } = await import(S + 'core/tables.js'), { placeFixtures } = await import(S + 'core/space.js'), { buildRound } = await import(S + 'core/dress.js');
for (const w of process.argv.slice(2)) {
  const world = (await import(S + 'worlds/' + w + '/index.js')).default, { kit, layout } = world, parts = [], table = { props: {}, fixtures: {}, shutters: [], scene: [], moving: [] };
  let at = 0;
  const put = (m) => {
    const n = m.pos.length / 3, normal = new Int8Array(n * 3), row = { n, i: m.index.length, at, min: m.min, max: m.max, t: m.triangles };
    for (let i = 0; i < n * 3; i++) normal[i] = Math.round(m.normal[i] * 127);
    for (const a of [new Float32Array(m.pos), new Uint32Array(m.index), normal, new Uint8Array(m.color), new Uint8Array(m.finish)]) { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength), pad = (4 - (b.length % 4)) % 4; parts.push(b, Buffer.alloc(pad)); at += b.length + pad; }
    return row;
  };
  for (const k of KINDS) for (let c = 0; c < COLORS; c++) for (let d = 0; d < 2; d++) table.props[k.id + c + d] = put(kit.prop(k.id, c, d));
  const r = buildRound(world, 1, layout.zones.map(() => true));
  for (const p of layout.places) for (const f of placeFixtures({ ...p, y: p.y ?? r.space.floor(p.x, p.z)?.y ?? 0 }, layout)) table.fixtures[[f.skin, f.w, f.h, f.d].join()] ??= put(kit.fixture(f.skin, f.w, f.h, f.d));
  table.shutters = layout.shutters.map((s) => put(kit.shutter(layout, s)));
  table.scene = kit.scene(layout).map((c) => ({ ...c, mesh: put(c.mesh) }));
  table.moving = kit.moving(layout).map((c) => ({ ...c, mesh: put(c.mesh) }));
  writeFileSync(W + 'kit-' + w + '.bin', Buffer.concat(parts));
  writeFileSync(W + 'kit-' + w + '.json', JSON.stringify(table));
  console.log(w, (at / 1e6).toFixed(1) + ' MB', 'scene', table.scene.reduce((s, c) => s + c.mesh.t, 0));
}
