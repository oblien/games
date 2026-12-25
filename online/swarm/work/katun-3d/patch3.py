import sys
src='/home/games/online/games/katun-3d/src/world/land.js'
s=open(src).read()
a=s.index("/** The slope of the plateau broken into ledges, drawn as painted rock over the ground */")
b=s.index("/** Water. pigment.r 0 middle 1 bank")
new='''/** Layers of the rock, from the foot up */
const STRATA = [0xa39a8a, 0xbab09b, 0xc9bfa7, 0xaea491, 0xd3c9b2, 0xc0b59d, 0x9f9788, 0xc5bba4];
/** The slope of the plateau broken into ledges, drawn as painted rock over the ground */
export function buildCliffs(ink, field) {
  const store = chunks(23), rand = lcg(417), DX = 0.58, DZ = 0.5, jx = (i, j) => (noise(i * 7.13, j * 3.7) - 0.5) * 0.34, jz = (i, j) => (noise(i * 2.9 + 40, j * 5.31) - 0.5) * 0.3;
  const point = (i, j) => {
    const x = i * DX + jx(i, j), z = -37 + j * DZ + jz(i, j), c = field.cliff(x, z);
    return { p: [x, field.height(x, z) - (c > 0 ? 0 : 0.12), z], c };
  };
  const cols = Math.ceil(24 / DX), rows = Math.round(25.6 / DZ), grid = [];
  for (let j = 0; j <= rows; j++) grid.push(Array.from({ length: cols * 2 + 1 }, (_, i) => point(i - cols, j)));
  // Bands of stone that dip a little, a dark foot, bright edges, cracks. Painted per corner, so nothing flickers from face to face.
  const paint = ([x, y, z], up) => {
    const level = y * 1.75 + x * 0.05 + (noise(x * 0.33 + 9, z * 0.33) - 0.5) * 1.5 + 40, i = Math.floor(level), n = STRATA.length, f = level - i;
    const crack = noise(x * 1.9 + 20, z * 1.9) > 0.72 ? 0.2 : 0;
    return tint(mixColor(STRATA[i % n], STRATA[(i + 1) % n], smooth((f - 0.55) / 0.45)), 0.13 * up - 0.02 - 0.3 * smooth((1.3 - y) / 1.7) - crack * (1 - up));
  };
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols * 2; i++) {
    const at = (a, b) => grid[Math.max(0, Math.min(rows, a))][Math.max(0, Math.min(cols * 2, b))].p;
    grid[j][i].n = unit3(cross3(sub3(at(j + 1, i), at(j - 1, i)), sub3(at(j, i + 1), at(j, i - 1))));
  }
  for (let j = 1; j <= rows; j++)
    for (let i = 1; i <= cols * 2; i++) {
      const p = grid[j - 1][i - 1], q = grid[j - 1][i], r = grid[j][i], s = grid[j][i - 1];
      if (Math.max(p.c, q.c, r.c, s.c) < 0.03) continue;
      const b = store.at(r.p[0], r.p[2]);
      for (const face of (i + j) % 2 ? [[p, s, r], [p, r, q]] : [[p, s, q], [q, s, r]]) {
        const plane = unit3(cross3(sub3(face[1].p, face[0].p), sub3(face[2].p, face[0].p))), up = Math.abs(plane[1]), [x, , z] = face[0].p, grassy = up > 0.8 && noise(x * 0.6 + 3, z * 0.6) > 0.3;
        const jitter = (rand() - 0.5) * 0.06, turf = 0x506a20 + (Math.floor(rand() * 40) << 16);
        b.finish = grassy ? FINISH.turf : FINISH.karst;
        b.faces.push(...face.map((c) => b.vertex(c.p, grassy ? turf : tint(paint(c.p, up), jitter), unit3(add3(plane, c.n, 0.9)))));
      }
    }
  store.draw(ink.props, ink.mat.stone);
}

'''
s=s[:a]+new+s[b:]
s=s.replace("import { FINISH, lcg, MeshBuilder, mixColor, pick, TAU, tint } from '../engine/kit.js';","import { add3, cross3, FINISH, lcg, MeshBuilder, mixColor, pick, sub3, TAU, tint, unit3 } from '../engine/kit.js';")
open('/home/games/online/games/katun-3d/src/world/land.js.new','w').write(s)
