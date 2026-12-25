P='/home/games/online/games/rooftails/src/worlds/village/'
def sub(f, pairs):
    s=open(P+f).read()
    for a,b in pairs:
        n=s.count(a)
        if n!=1: raise SystemExit(f'{f}: {n} matches for: {a[:130]}')
        s=s.replace(a,b)
    open(P+f,'w').write(s)
sub('terrain.js',[
("""/** Grass and flowers of a zone. They keep to edges, trees and quiet corners and leave the paths free */
export function meadow(m, layout, id, tufts, blossoms) {
  const zone = layout.zones[id], tone = trodden(layout), r = zone.rect, y = zone.y, blocked =""",
"""/** Grass and flowers of a zone as plain numbers. look.js draws them, swaying, in one draw call. They keep to edges, trees and quiet corners
 *  and leave the paths free. plant(x, y, z, height, grass, petal or null, core) */
function meadow(m, layout, tone, id, tufts, blossoms, plant) {
  const zone = layout.zones[id], r = zone.rect, y = zone.y, blocked ="""),
("""  for (let k = 0; k < tufts; k++) { const p = spot(0.55); if (p) tuft(m, p[0], y, p[1], m.rand(0.1, 0.24), null, m.random() < 0.5 ? 5 : 4); }
  for (let k = 0; k < blossoms; k++) { const p = spot(0.2); if (!p) continue; const c = PETALS[Math.floor(noise(p[0] * 0.4, p[1] * 0.4, 71) * 2.99)], n = 2 + Math.floor(m.random() * 3); for (let i = 0; i < n; i++) flower(m, p[0] + m.rand(-0.22, 0.22), y, p[1] + m.rand(-0.22, 0.22), m.rand(0.12, 0.27), m.vary(c, 0.06), c === '#f2c53d' ? '#c9862a' : '#f2c53d'); }
}""",
"""  const blade = () => m.vary(mix(GRASS[Math.floor(m.random() * 4)], MEADOW[id][1], 0.35), 0.1);
  for (let k = 0; k < tufts; k++) { const p = spot(0.55); if (p) plant(p[0], y, p[1], m.rand(0.1, 0.25), blade(), null, 0); }
  // Flowers come in families of one colour
  for (let k = 0; k < blossoms; k++) { const p = spot(0.22); if (!p) continue; const c = PETALS[Math.floor(noise(p[0] * 0.4, p[1] * 0.4, 71) * 2.99)], n = 2 + Math.floor(m.random() * 4); for (let i = 0; i < n; i++) { const x = p[0] + m.rand(-0.3, 0.3), z = p[1] + m.rand(-0.3, 0.3); if (!blocked(x, z)) plant(x, y, z, m.rand(0.14, 0.28), blade(), m.vary(c, 0.08), c === '#f2c53d' ? '#c9862a' : '#f2c53d'); } }
}
const GRASS = ['#6e9a35', '#8fb244', '#b9c95a', '#5a8a38'];
/** Every plant of the meadows, mixed, so that the first part of the list is a thinner meadow. @returns {number[][]} [x, y, z, height, grass, petal | -1, core] */
export function plants(layout) {
  const out = [], tone = trodden(layout), m = new MeshBuilder({ seed: 17 });
  [[150, 30], [520, 120], [430, 80], [380, 90], [240, 44], [430, 110]].forEach(([t, b], id) => meadow(m, layout, tone, id, t, b, (x, y, z, h, grass, petal, core) => out.push([x, y, z, h, rgb(grass), petal === null ? -1 : rgb(petal), rgb(core)])));
  for (let k = out.length - 1; k > 0; k--) { const j = Math.floor(m.random() * (k + 1)); [out[k], out[j]] = [out[j], out[k]]; }
  return out;
}"""),
("""import { C, TAU, mix, shade, wisp } from './shapes.js';""","""import { MeshBuilder, rgb } from '../../kit/mesh.js';
import { C, TAU, mix, shade, wisp } from './shapes.js';"""),
])
sub('scene.js',[
("""import { banks, cliff, flagstones, fringe, ground, meadow, mountains, mountainside, stream, trodden } from './terrain.js';""","""import { banks, cliff, flagstones, fringe, ground, mountains, mountainside, stream, trodden } from './terrain.js';"""),
("""  meadow(Z[0], layout, 0, 90, 26); meadow(Z[1], layout, 1, 230, 80); meadow(Z[2], layout, 2, 200, 50); meadow(Z[3], layout, 3, 170, 56); meadow(Z[4], layout, 4, 110, 26); meadow(Z[5], layout, 5, 190, 70);
""",""),
("""  drystone(m, s) { dryWall(m, s, { palette: s.x < -8.5 || s.z < -7 ? STONES : WARM }); },""","""  drystone(m, s) { dryWall(m, s, { palette: s.x < -8.5 || s.z < -7 ? STONES : WARM, plain: s.z > 13.6 ? 's' : s.x < -20.7 ? 'w' : '' }); },"""),
])
sub('houses.js',[
("""shell(m, r, { base: 0, outer: (b, x0, x1, y0, y1) => masonry(b, x0, x1, y0, y1, { palette: STONES, moss: 0.16, row: 0.22, size: 0.32, deep: y1 > 2.2 && y0 > 1.8 ? 0 : 0.026 }),""","""shell(m, r, { base: 1.9, moss: 0.16, outer: (b, x0, x1, y0, y1) => masonry(b, x0, x1, y0, y1, { palette: STONES, moss: 0.1, row: 0.26, size: 0.38, deep: 0 }),"""),
("""{ palette: o.stones ?? STONES, moss: 0.24, deep: 0.03 }));""","""{ palette: o.stones ?? STONES, moss: o.moss ?? 0.24, deep: 0.034 }));"""),
])
sub('nature.js',[
("""pine(m, x, y, z, h, { r: h * 0.24, trunk: h * 0.03, tiers: 3, sides: 6, green, tip });""","""pine(m, x, y, z, h, { r: h * 0.24, trunk: h * 0.03, tiers: 3, sides: 5, green, tip });"""),
])
print('ok')
