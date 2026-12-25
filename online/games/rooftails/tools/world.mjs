// Everything a world builder needs, without a browser:
//   node tools/world.mjs check market            layout, dressing, ways, kit sizes and triangle budgets. Exit code 1 on errors
//   node tools/world.mjs map market [out.jpg]    plan view: rooms, solids, furniture by class, lanes, gates, bells, problems
//   node tools/world.mjs props market [out.jpg] [--detail 1] [--only bowl,hat] [--color 1]     contact sheet of all 39 kinds
//   node tools/world.mjs see market out.jpg --from x,y,z --to x,y,z [--seed 3] [--fov 56] [--no-props]    a picture inside the furnished world
// Without a path pictures go to .dev/pictures/ in the game folder, which git ignores.
import { mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import sharp from 'sharp';
import { KINDS, KIND, MAX_MOVERS } from '../src/core/tables.js';
import { DEG, cm } from '../src/core/math.js';
import { dress, openZones } from '../src/core/dress.js';
import { doorways, placeFixtures, roomPieces } from '../src/core/space.js';
import { createNav } from '../src/core/nav.js';
import { sceneOf } from '../src/core/vignettes.js';
import { render, save, sheet } from './raster.mjs';

const [command, id, ...rest] = process.argv.slice(2);
const flag = (name) => { const i = rest.indexOf('--' + name); return i < 0 ? undefined : rest[i + 1]?.startsWith('--') || rest[i + 1] === undefined ? true : rest[i + 1]; };
if (!command || !id) { console.log('node tools/world.mjs check|map|props|see <world> ...'); process.exit(1); }
const { default: world } = await import('../src/worlds/' + id + '/index.js');
const { layout, kit } = world, out = resolve(rest[0] && !rest[0].startsWith('--') ? rest[0] : join(import.meta.dirname, '../.dev/pictures', id + '-' + command + '.jpg'));
if (command !== 'check') mkdirSync(dirname(out), { recursive: true });
const seed = Number(flag('seed') ?? 1);
/** Largest triangle counts of the near version. The far version may have 35% of the near one, at least 24 */
const TRIS = { tiny: 420, small: 700, medium: 1000, large: 1500, huge: 3200 };

if (command === 'check') {
  const errors = [], notes = [], need = (ok, text) => ok || errors.push(text);
  const [x0, z0, x1, z1] = layout.bounds;
  need(x0 >= -23.5 && z0 >= -23.5 && x1 <= 23.5 && z1 <= 23.5, 'bounds must stay inside -23.5..23.5');
  need(layout.zones.length === 6, 'six zones, found ' + layout.zones.length);
  need(layout.rooms.length >= 6 && layout.zones.every((_, i) => layout.rooms.some((r) => r.zone === i)), 'every zone needs an interior');
  for (const r of layout.rooms) {
    need(r.openings.filter((o) => o.kind !== 'window').length >= 1 && r.openings.length >= 2, r.id + ': two ways out, at least one door');
    for (const o of r.openings) if (o.kind === 'door') need(o.w >= 1.1, r.id + ': door is ' + o.w + ' m wide, at least 1.1');
  }
  need(layout.gates.patrol.length >= 4 && layout.gates.hiders.length >= 11, 'gates: 4 patrol and 11 hider spots');
  need(layout.bells.length === 3 && new Set(layout.bells.map((b) => b.zone)).size === 3, 'three bells in three zones');
  need(layout.zones.every((_, i) => layout.warm.some((w) => w.zone === i)), 'one warm spot per zone');
  need(layout.paths.length >= 6, 'six wanderer paths');
  need(layout.lamps.length >= 6, 'lamps for the light field');
  const all = layout.zones.map(() => true), { space, props } = dress(layout, 1);
  // Furniture that never fits
  const lost = new Map();
  for (let s = 1; s <= 8; s++) for (const d of dress(layout, s).dropped) { const k = d.v + ' #' + d.place + ' ' + d.kind, row = lost.get(k) ?? [0, d]; row[0]++; lost.set(k, row); }
  for (const [k, [n, d]] of lost) (n >= 4 ? errors : notes).push('does not fit in ' + n + ' of 8 seeds: ' + k + ' at ' + d.x + ', ' + d.z + ' (' + d.why + ')');
  const count = props.length, by = Object.fromEntries(KINDS.map((k) => [k.id, layout.singles.filter((q) => q.kind === k.id).length + layout.places.reduce((n, q) => n + sceneOf(layout, q.v).pieces.filter((v) => v[0] === k.id).length, 0)])), rare = KINDS.filter((k) => by[k.id] < 4);
  need(count >= 260, 'only ' + count + ' props, at least 260');
  need(count <= 420, count + ' props, at most 420');
  need(!rare.length, 'fewer than 4 copies on the full map: ' + rare.map((k) => k.id + ' ' + by[k.id]).join(', '));
  layout.zones.forEach((z, i) => { const n = props.filter((p) => p.zone === i).length; need(n >= 30, z.name + ' has only ' + n + ' props'); });
  // Ways
  const nav = createNav(space), start = layout.gates.patrol[0], seen = nav.reach(start.x, start.z), go = (x, z, what, far = 0.7) => { const i = nav.near(x, z); need(i >= 0 && seen[i] && Math.hypot(nav.x(i) - x, nav.z(i) - z) < far, 'cannot be reached: ' + what + ' at ' + cm(x) + ', ' + cm(z)); };
  layout.rooms.forEach((r) => go(r.x, r.z, 'room ' + r.id, 1.6));
  doorways(layout).forEach((d) => go(d.x, d.z, 'doorway of ' + layout.rooms[d.room].id, 0.6));
  layout.bells.forEach((b, i) => go(b.x, b.z, 'bell ' + i, 1.1));
  [...layout.gates.patrol, ...layout.gates.hiders].forEach((g, i) => { go(g.x, g.z, 'spawn ' + i); need(Math.abs((space.floor(g.x, g.z)?.y ?? 99) - g.y) < 0.05, 'spawn ' + i + ' is not on the floor'); });
  layout.paths.forEach((p, i) => p.forEach(([x, z], k) => { const [bx, bz] = p[(k + 1) % p.length]; need(nav.path(x, z, bx, bz), 'path ' + i + ' is broken after point ' + k); go(x, z, 'path ' + i + ' point ' + k); }));
  for (let s = 1; s <= 12; s++) for (const n of [2, 3, 4, 5]) {
    const open = openZones(layout, n, s), sp = dress(layout, s, open).space, nv = createNav(sp);
    need(open.filter(Boolean).length === n, 'could not open ' + n + ' neighbouring zones, seed ' + s);
    const cells = open.flatMap((o, i) => (o ? [nv.near((layout.zones[i].rect[0] + layout.zones[i].rect[2]) / 2, (layout.zones[i].rect[1] + layout.zones[i].rect[3]) / 2)] : [])), r = nv.reach(nv.x(cells[0]), nv.z(cells[0]));
    need(cells.every((c) => c >= 0 && r[c]), 'open zones ' + open.map(Number).join('') + ' are not connected');
  }
  // Kit
  for (const k of KINDS) for (const c of [0, 1, 2]) {
    const near = kit.prop(k.id, c, 0), far = kit.prop(k.id, c, 1);
    for (const [m, name] of [[near, 'near'], [far, 'far']]) {
      const size = m.max.map((v, i) => v - m.min[i]), want = [k.w, k.h, k.d];
      if (m.pos.some((v) => v !== v) || m.normal.some((v) => v !== v)) errors.push(k.id + ' ' + name + ' has broken numbers');
      if (size.some((v, i) => v > want[i] + 0.05)) errors.push(k.id + ' ' + name + ' colour ' + c + ' is ' + size.map((v) => v.toFixed(2)).join(' x ') + ' (w h d), larger than its hitbox ' + want.join(' x '));
      else if (c === 0 && size.some((v, i) => v < want[i] * 0.86)) (name === 'near' ? errors : notes).push(k.id + ' ' + name + ' is ' + size.map((v) => v.toFixed(2)).join(' x ') + ', much smaller than ' + want.join(' x '));
      if (m.min[1] < -0.02) errors.push(k.id + ' ' + name + ' reaches below the floor: ' + m.min[1].toFixed(2));
    }
    if (near.triangles > TRIS[k.cls]) errors.push(k.id + ' has ' + near.triangles + ' triangles, budget ' + TRIS[k.cls]);
    if (c === 0 && far.triangles > Math.max(60, near.triangles * 0.4)) notes.push(k.id + ' far version has ' + far.triangles + ' of ' + near.triangles + ' triangles');
  }
  if (kit.missing.length) (['greybox'].includes(id) ? notes : errors).push('still grey: ' + kit.missing.join(' '));
  const scene = kit.scene(layout), tris = scene.reduce((n, c) => n + c.mesh.triangles, 0), propTris = props.reduce((n, p) => n + kit.prop(KINDS[p.kind].id, p.color, 0).triangles, 0);
  need(tris <= 150000, 'architecture has ' + tris + ' triangles, budget 150000');
  console.log(world.title + ': ' + count + ' props (' + layout.zones.map((z, i) => z.name + ' ' + props.filter((p) => p.zone === i).length).join(', ') + ')');
  console.log('  architecture ' + scene.length + ' chunks, ' + Math.round(tris / 1000) + 'k triangles. Furniture near ' + Math.round(propTris / 1000) + 'k. Mover ids up to ' + MAX_MOVERS);
  for (const n of notes) console.log('  note: ' + n);
  for (const e of errors) console.log('  ERROR ' + e);
  console.log(errors.length ? errors.length + ' errors' : 'OK');
  process.exitCode = errors.length ? 1 : 0;
} else if (command === 'map') {
  const { props, dropped } = dress(layout, seed), s = 26, [x0, z0, x1, z1] = layout.bounds.map((v, i) => v + (i < 2 ? -1 : 1)), W = (x1 - x0) * s, H = (z1 - z0) * s, X = (x) => ((x - x0) * s).toFixed(1), Z = (z) => ((z - z0) * s).toFixed(1);
  const box = (b, fill, extra = '') => '<rect x="' + (-b.w / 2) * s + '" y="' + (-b.d / 2) * s + '" width="' + b.w * s + '" height="' + b.d * s + '" fill="' + fill + '" ' + extra + ' transform="translate(' + X(b.x) + ' ' + Z(b.z) + ') rotate(' + -(b.yaw ?? 0) + ')"/>';
  const color = { tiny: '#ffd23f', small: '#7ed957', medium: '#4aa8ff', large: '#c77dff', huge: '#ff5d5d' }, text = (x, z, t, size = 12, fill = '#fff') => '<text x="' + X(x) + '" y="' + Z(z) + '" font-size="' + size + '" fill="' + fill + '" font-family="sans-serif" text-anchor="middle">' + String(t).replace(/[<&]/g, '') + '</text>';
  let g = '';
  for (const f of layout.floors) { const [a, b, c, d] = f.rect; g += '<rect x="' + X(a) + '" y="' + Z(b) + '" width="' + (c - a) * s + '" height="' + (d - b) * s + '" fill="' + (f.y1 === undefined ? 'hsl(200 10% ' + (22 + f.y * 9) + '%)' : '#6b5638') + '"/>'; }
  for (const r of layout.rooms) { g += box({ x: r.x, z: r.z, w: r.w, d: r.d }, '#5a4a3c'); for (const p of roomPieces(r)) if (p.role === 'wall') g += box(p, '#e8dcc4'); else if (p.role === 'sill') g += box(p, '#7fb4c9'); }
  for (const p of layout.places) for (const f of placeFixtures(p, layout)) g += box(f, '#a8794a');
  for (const b of layout.solids) g += box(b, b.tag === 'rail' ? '#c79a63' : b.tag === 'roof' ? '#8a5a5055' : '#8d949c');
  for (const l of layout.lanes) g += '<polyline points="' + l.map(([x, z]) => X(x) + ',' + Z(z)).join(' ') + '" fill="none" stroke="#ffffff" stroke-opacity=".25" stroke-width="' + s * 0.9 + '" stroke-linejoin="round" stroke-linecap="round"/>';
  for (const l of layout.paths) g += '<polygon points="' + l.map(([x, z]) => X(x) + ',' + Z(z)).join(' ') + '" fill="none" stroke="#9effc4" stroke-dasharray="5 5" stroke-width="2"/>';
  for (const p of props) { const k = KINDS[p.kind], q = { x: p.x, z: p.z, w: k.w, d: k.d, yaw: p.yaw / DEG }; g += k.round ? '<circle cx="' + X(p.x) + '" cy="' + Z(p.z) + '" r="' + (k.w / 2) * s + '" fill="' + color[k.cls] + '" stroke="#0008"/>' : box(q, color[k.cls], 'stroke="#0008"'); g += '<line x1="' + X(p.x) + '" y1="' + Z(p.z) + '" x2="' + X(p.x - Math.sin(p.yaw) * k.d * 0.5) + '" y2="' + Z(p.z - Math.cos(p.yaw) * k.d * 0.5) + '" stroke="#000" stroke-width="1.5"/>'; }
  for (const p of props) if (KINDS[p.kind].cls !== 'tiny') g += text(p.x, p.z + 0.1, KINDS[p.kind].id, 8, '#000');
  for (const d of dropped) g += '<circle cx="' + X(d.x) + '" cy="' + Z(d.z) + '" r="9" fill="none" stroke="#ff2020" stroke-width="3"/>' + text(d.x, d.z - 0.4, d.kind + ' ' + d.why, 10, '#ff8080');
  layout.zones.forEach((z) => (g += text((z.rect[0] + z.rect[2]) / 2, z.rect[1] + 0.6, z.name + ' y' + z.y, 15)));
  layout.gates.patrol.forEach((p) => (g += text(p.x, p.z, 'P', 14, '#ffd426')));
  layout.gates.hiders.forEach((p) => (g += text(p.x, p.z, 'H', 11, '#ff6b4a')));
  layout.bells.forEach((p) => (g += text(p.x, p.z, 'BELL', 13, '#ffe066')));
  layout.warm.forEach((p) => (g += text(p.x, p.z, 'warm', 10, '#ff9a3d')));
  layout.places.forEach((p, i) => { if (!sceneOf(layout, p.v)) throw Error('Unknown vignette ' + p.v); g += text(p.x, p.z, i + ' ' + p.v, 9, '#fff'); });
  await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '"><rect width="100%" height="100%" fill="#10141a"/>' + g + '</svg>')).jpeg({ quality: 90 }).toFile(out);
  console.log(out + ' (' + props.length + ' props, ' + dropped.length + ' dropped, seed ' + seed + ')');
} else if (command === 'props') {
  const detail = Number(flag('detail') ?? 0), only = typeof flag('only') === 'string' ? flag('only').split(',') : KINDS.map((k) => k.id), c = Number(flag('color') ?? 0);
  await sheet(only.map((k) => { const mesh = kit.prop(k, c, detail), q = KIND[k], size = mesh.max.map((v, i) => v - mesh.min[i]); return { mesh, title: k, note: mesh.triangles + ' tris  ' + size.map((v) => v.toFixed(2)).join('x') + ' / ' + [q.w, q.h, q.d].join('x'), bad: size.some((v, i) => v > [q.w, q.h, q.d][i] + 0.05) || mesh.triangles > TRIS[q.cls] }; }), out, { columns: Math.min(8, only.length), size: only.length < 9 ? 300 : 210, yaw: Number(flag('yaw') ?? 0.6) });
  console.log(out);
} else if (command === 'see') {
  const nums = (name, or) => (typeof flag(name) === 'string' ? flag(name).split(',').map(Number) : or), began = Date.now(), { props } = dress(layout, seed), items = kit.scene(layout).map((c) => ({ mesh: c.mesh, cast: c.cast !== false }));
  for (const p of layout.places) for (const f of placeFixtures({ ...p, y: p.y ?? dressY(p) }, layout)) items.push({ mesh: kit.fixture(f.skin, f.w, f.h, f.d), x: f.x, y: f.y, z: f.z, yaw: f.yaw * DEG });
  for (const m of kit.moving(layout)) items.push({ mesh: m.mesh, x: m.x, y: m.y, z: m.z, yaw: m.yaw * DEG });
  if (!flag('no-props')) for (const p of props) items.push({ mesh: kit.prop(KINDS[p.kind].id, p.color, 0), x: p.x, y: p.y, z: p.z, yaw: p.yaw });
  const image = render(items, { from: nums('from', [0, 14, 22]), to: nums('to', [0, 0, 0]), fov: Number(flag('fov') ?? 56), width: Number(flag('width') ?? 1120), height: Number(flag('height') ?? 630), look: world.look, lamps: layout.lamps.map((l) => ({ ...l, power: l.power * (world.look.lampPower ?? 1) })) });
  await save(image, out);
  console.log(out + ' ' + Math.round(image.triangles / 1000) + 'k triangles, ' + (Date.now() - began) + ' ms');
} else console.log('Unknown command ' + command);
function dressY(p) { const f = layout.floors.filter((v) => p.x >= v.rect[0] && p.x <= v.rect[2] && p.z >= v.rect[1] && p.z <= v.rect[3] && v.y1 === undefined); return Math.max(...f.map((v) => v.y), 0); }
