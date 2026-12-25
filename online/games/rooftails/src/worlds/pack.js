// Turns a world's builder functions into a Kit. Kinds a world has not built yet fall back to grey shapes, so everything always runs.
import { DEG } from '../core/math.js';
import { KIND } from '../core/tables.js';
import { ROOM, roomPieces } from '../core/space.js';
import { MeshBuilder, shade } from '../kit/mesh.js';

const GREY = ['#b7b2a6', '#8fa3b0', '#c9a27a'];
/** Plain but readable stand-in of the right size. The light panel marks the front (-z). */
export function greyProp(m, id, color) {
  const k = KIND[id], c = GREY[color % 3], { w, d, h } = k;
  if (id === 'table' || id === 'bench') {
    m.use('plank').box(0, h - 0.07, 0, w, 0.07, d, c);
    for (const x of [-1, 1]) for (const z of [-1, 1]) m.use('post').box(x * (w / 2 - 0.07), 0, z * (d / 2 - 0.07), 0.07, h - 0.07, 0.07, shade(c, -0.2));
  } else if (id === 'chair') {
    m.use('plank').box(0, 0.38, 0, w, 0.06, d, c).box(0, 0.44, d / 2 - 0.03, w, h - 0.44, 0.05, c);
    for (const x of [-1, 1]) for (const z of [-1, 1]) m.use('post').box(x * (w / 2 - 0.04), 0, z * (d / 2 - 0.04), 0.05, 0.38, 0.05, shade(c, -0.2));
  } else if (k.round) m.use('clay').lathe(0, 0, 0, [[0, w * 0.42], [h * 0.12, w * 0.5], [h * 0.85, w * 0.46], [h, w * 0.34]], c, { sides: 14 });
  else {
    m.use('paint').box(0, 0, 0, w, h, d, c);
    m.fine(() => m.use('plain').box(0, h * 0.25, -d / 2 + 0.012, w * 0.6, h * 0.5, 0.02, shade(c, 0.5), { bevel: 0 }));
  }
}
/** Draws a layout as plain boxes: floors, walls, solids. Good enough to walk around before the art exists. */
export function greyScene(layout) {
  const chunks = layout.zones.map((z, i) => ({ name: z.id, zone: i, m: new MeshBuilder({ seed: i + 1 }) })), rest = { name: 'rest', zone: -1, m: new MeshBuilder({ seed: 99 }) };
  const of = (x, z) => chunks.find((c) => { const r = layout.zones[c.zone].rect; return x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3]; }) ?? rest;
  for (const f of layout.floors) {
    const [x0, z0, x1, z1] = f.rect, m = of((x0 + x1) / 2, (z0 + z1) / 2).m, c = '#6f7a70';
    if (f.y1 === undefined) m.use('stone').box((x0 + x1) / 2, f.y - 0.4, (z0 + z1) / 2, x1 - x0, 0.4, z1 - z0, '#59605a', { top: c, bevel: 0.02 });
    else {
      const along = f.axis === 'z';
      m.use('plank').quad([x0, f.y, z0], [x0, along ? f.y1 : f.y, z1], [x1, f.y1, z1], [x1, along ? f.y : f.y1, z0], '#a08a64');
    }
  }
  for (const r of layout.rooms) for (const p of roomPieces(r)) of(r.x, r.z).m.use('plaster').box(p.x, p.y, p.z, p.w, p.h, p.d, p.role === 'ceiling' ? '#7c5f55' : '#cbbfa8', { bevel: 0 });
  for (const s of layout.solids) of(s.x, s.z).m.use('stone').box(s.x, s.y, s.z, s.w, s.h, s.d, s.tag === 'rail' ? '#8c7a5c' : '#94908a', { yaw: s.yaw ?? 0 });
  return [...chunks, rest].filter((c) => c.m.triangles).map((c) => ({ name: c.name, zone: c.zone, mesh: c.m.build(), cast: true }));
}

/**
 * @param {{id:string, title:string, layout:any, look:any, theme:any,
 *   props?:Record<string,(m:MeshBuilder, color:number, detail:number) => void>, fixtures?:Record<string,(m:MeshBuilder, w:number, h:number, d:number) => void>,
 *   scene?:(layout:any) => any[], shutter?:(m:MeshBuilder, s:any) => void, moving?:(layout:any) => any[]}} parts
 *   A prop builder draws around the origin: middle of the base, front to -z. It is called with detail 0 and 1; m.fine(), m.sides() and the
 *   automatic bevels already thin out detail 1.
 * @returns {import('../core/types.js').World}
 */
export function definePack({ id, title, layout, look, theme, props = {}, fixtures = {}, scene = greyScene, shutter, moving = () => [] }) {
  const cache = new Map(), keep = (key, make) => {
    if (!cache.has(key)) cache.set(key, make());
    return cache.get(key);
  };
  const kit = {
    /** Kinds this world still draws in grey */
    missing: Object.keys(KIND).filter((k) => !props[k]),
    prop: (kind, color = 0, detail = 0) =>
      keep(kind + color + detail, () => {
        const m = new MeshBuilder({ seed: KIND[kind].index * 7 + color + 1, detail }).ao(Math.min(0.35, KIND[kind].h * 0.6), 0.4);
        if (props[kind]) props[kind](m, color, detail);
        else greyProp(m, kind, color);
        return m.build();
      }),
    fixture: (skin, w, h, d) =>
      keep('fixture ' + skin + w + h + d, () => {
        const m = new MeshBuilder({ seed: 5 });
        if (fixtures[skin]) fixtures[skin](m, w, h, d);
        else m.use('plank').box(0, 0, 0, w, h, d, '#8d6b4a');
        return m.build();
      }),
    scene: () => keep('scene', () => scene(layout)),
    shutter: (_, s) =>
      keep('shutter ' + s.w + ' ' + s.h + ' ' + s.d, () => {
        const m = new MeshBuilder({ seed: 6 });
        if (shutter) shutter(m, s);
        else m.use('metal').box(0, 0, 0, s.w, s.h, s.d, '#7d8894');
        return m.build();
      }),
    moving: () => keep('moving', () => moving(layout)),
  };
  return { id, title, layout, kit, look, theme };
}
export { DEG, ROOM };
