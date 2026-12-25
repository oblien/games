P='/home/games/online/games/rooftails/src/worlds/village/'
def sub(f, pairs):
    s=open(P+f).read()
    for a,b in pairs:
        n=s.count(a)
        if n!=1: raise SystemExit(f'{f}: {n} matches for: {a[:130]}')
        s=s.replace(a,b)
    open(P+f,'w').write(s)
sub('nature.js',[
("""export function boulder(m, x, y, z, w, h, d, color = C.stone2, moss = 0.5) {
  const n = 9, rows""","""export function boulder(m, x, y, z, w, h, d, color = C.stone2, moss = 0.5) {
  const n = Math.max(w, h, d) < 0.9 ? 6 : 8, rows"""),
("""{ sides: 9, rings: 6, jitter: 0.12, top: mix(c, b, 0.85), bottom: shade(c, -0.42) });""","""{ sides: 8, rings: 5, jitter: 0.12, top: mix(c, b, 0.85), bottom: shade(c, -0.42) });"""),
("""  if (fruit) for (let k = 0; k < 16; k++)""","""  if (fruit) for (let k = 0; k < 15; k++)"""),
("""0.062, 0.058, 0.062, k % 4 ? fruit : shade(fruit, 0.3), { sides: 5, rings: 4, top: shade(fruit, 0.3) }); }""","""0.068, 0.062, 0.068, k % 4 ? fruit : shade(fruit, 0.3), { sides: 5, rings: 2, top: shade(fruit, 0.3) }); }"""),
("""c, { sides: 7, rings: 5, jitter: 0.13, top: shade(c, 0.28), bottom: shade(c, -0.35) });
  }""","""c, { sides: 7, rings: 4, jitter: 0.13, top: shade(c, 0.28), bottom: shade(c, -0.35) });
  }"""),
("""  for (let k = 0; k < n * 4; k++)""","""  for (let k = 0; k < n * 3; k++)"""),
("""0.035, 0.03, 0.035, k % 3 ? flower : '#f6c7cf', { sides: 5, rings: 2 }); }""","""0.04, 0.034, 0.04, k % 3 ? flower : '#f6c7cf', { sides: 4, rings: 2 }); }"""),
("""/** Grass tuft, up to a cat's knee */
export function tuft(m, x, y, z, h = 0.18, color = null, n = 5) {""","""/** Grass tuft, up to a cat's knee. The meadows get many more of them, swaying, from look.js */
export function tuft(m, x, y, z, h = 0.18, color = null, n = 5) {
  n = Math.max(3, n - 1);"""),
("""h * 0.095, c); }
  return m;""","""h * 0.11, c); }
  return m;"""),
("""  const n = 5, p = Array.from({ length: n * 2 }, (_, k) => { const a = (k / (n * 2)) * TAU, q = k % 2 ? r * 0.55 : r; return [t[0] + Math.sin(a) * q, t[1] + (k % 2 ? 0 : 0.012), t[2] + Math.cos(a) * q]; });
  for (let k = 0; k < n * 2; k++) m.tri(p[k], p[(k + 1) % (n * 2)], t, petal, petal, core);
  return m;""","""  const n = 5, turn = m.rand(0, 1), P = (a, q, up) => [t[0] + Math.sin(a) * q, t[1] + up, t[2] + Math.cos(a) * q];
  for (let k = 0; k < n; k++) { const a = ((k + turn) / n) * TAU; m.tri(P(a - 0.52, r, 0.012), P(a + 0.52, r, 0.012), t, petal, petal, core); }
  return m;"""),
("""r * 0.62, r * 0.56, r * 0.62, c, { sides: 7, rings: 5, jitter: 0.16, top: shade(c, 0.3), bottom: shade(c, -0.4) }); }""","""r * 0.62, r * 0.56, r * 0.62, c, { sides: 7, rings: 4, jitter: 0.16, top: shade(c, 0.3), bottom: shade(c, -0.4) }); }"""),
("""r * 0.11, r * 0.1, r * 0.11, k % 3 ? flowers : shade(flowers, 0.35), { sides: 5, rings: 3 }); }""","""r * 0.13, r * 0.11, r * 0.13, k % 3 ? flowers : shade(flowers, 0.35), { sides: 5, rings: 2 }); }"""),
])
sub('terrain.js',[
("""export function ground(m, layout, step = 0.46) {""","""export function ground(m, layout, step = 0.6) {"""),
("""    const n = 24, under = '#6b4f37';""","""    const n = 6, under = '#6b4f37';"""),
("""out = inset(0.028), top = inset(0.075);
    m.quad(...top.map(([a, b]) => [a, up, b]), shade(c, 0.08));
    for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; m.quad([out[k][0], y - 0.004, out[k][1]], [out[n][0], y - 0.004, out[n][1]], [top[n][0], up, top[n][1]], [top[k][0], up, top[k][1]], shade(c, -0.28), shade(c, -0.28), c, c); }""",
"""out = inset(0.022), top = inset(0.07);
    // A dark slab with a lighter one on it: reads like a worn edge and costs four triangles
    m.quad(...out.map(([a, b]) => [a, y + 0.007, b]), shade(c, -0.3));
    m.quad(...top.map(([a, b]) => [a, up, b]), shade(c, 0.1), shade(c, 0.04), shade(c, 0.08), shade(c, 0.02));"""),
("""  const tone = groundTone(layout), N = 74, Z""","""  const tone = groundTone(layout), N = 60, Z"""),
("""    for (let i = 0; i < 4; i++) { const c = (z, t)""","""    for (let i = 0; i < 3; i++) { const c = (z, t)"""),
("""m.quad(Q(b, i / 4), Q(b, (i + 1) / 4), Q(a, (i + 1) / 4), Q(a, i / 4), c(b, i / 4), c(b, (i + 1) / 4), c(a, (i + 1) / 4), c(a, i / 4)); }""","""m.quad(Q(b, i / 3), Q(b, (i + 1) / 3), Q(a, (i + 1) / 3), Q(a, i / 3), c(b, i / 3), c(b, (i + 1) / 3), c(a, (i + 1) / 3), c(a, i / 3)); }"""),
("""  for (let z = z0; z < z1; z += 0.34) {""","""  for (let z = z0; z < z1; z += 0.38) {"""),
])
sub('houses.js',[
("""import { arc, around, boardGable,""","""import { arc, around, board, boardGable,"""),
("""          m.use('stone').box(q.c, -0.06, r.t / 2, q.w - 0.01, 0.071, r.t + 0.02, '#a59a8a', { bevel: 0 }).box(q.c, -0.07, -0.2, q.w + 0.24, 0.083, 0.4, '#b0a490', { bevel: 0.015 });""",
"""          m.use('stone').quad([q.a, 0.011, r.t], [q.b, 0.011, r.t], [q.b, 0.011, 0], [q.a, 0.011, 0], '#a59a8a').box(q.c, -0.07, -0.2, q.w + 0.24, 0.083, 0.4, '#b0a490', { bevel: 0.015 });"""),
("""(a, b) => m.use('plank').box((a + b) / 2, w.h - 0.03, -0.018, b - a, 0.07, 0.05, w.rail, { bevel: 0.01 }));""","""(a, b) => board(m.use('plank'), a, b, w.h - 0.03, w.h + 0.04, 0.043, w.rail, { edge: 0.012 }));"""),
("""(a, b) => m.use('plank').box((a + b) / 2, 0, -0.016, b - a, 0.09, 0.034, o.skirt ?? shade(o.trim, -0.2), { bevel: 0 }));""","""(a, b) => board(m.use('plank'), a, b, 0, 0.09, 0.033, o.skirt ?? shade(o.trim, -0.2), { edge: 0.008 }));"""),
("""if (x1 - x0 > 0.05) m.use('plank').box((x0 + x1) / 2, y, -0.016, x1 - x0, w, 0.05, m.vary(color, 0.08), { bevel: 0.01 }); });""","""if (x1 - x0 > 0.05) board(m.use('plank'), x0, x1, y, y + w, 0.041, m.vary(color, 0.08), { edge: 0.012 }); });"""),
("""const boards = (m, r, color, axis = 'x', top) => m.boards(r.x, r.y - 0.055, r.z, r.w, 0.065, r.d, Math.round((axis === 'x' ? r.d : r.w) / 0.27), color, { axis, vary: 0.16, top });""",
"""/** Floor of worn boards with dark seams */
function boards(m, r, color, axis = 'x', top = color) {
  const n = Math.round((axis === 'x' ? r.d : r.w) / 0.27), y = r.y + 0.01, [x0, x1, z0, z1] = [r.x - r.w / 2, r.x + r.w / 2, r.z - r.d / 2, r.z + r.d / 2], flat = (a, b, c, d, h, q, e = q) => m.quad([a, h, d], [b, h, d], [b, h, c], [a, h, c], q, e, e, q);
  flat(x0, x1, z0, z1, y - 0.006, shade(color, -0.62));
  m.use(axis === 'x' ? 'plank' : 'beam');
  for (let k = 0; k < n; k++) {
    // Two boards end to end in every row, the joint wanders
    const c = m.vary(top, 0.16), e = m.vary(top, 0.16), t = 0.3 + 0.4 * m.random(), h = y - m.random() * 0.003, g = 0.006;
    if (axis === 'x') { const a = z0 + ((z1 - z0) * k) / n + g, b = z0 + ((z1 - z0) * (k + 1)) / n - g, s = x0 + (x1 - x0) * t; flat(x0, s - g, a, b, h, c, shade(c, 0.05)); flat(s + g, x1, a, b, h, e, shade(e, -0.05)); }
    else { const a = x0 + ((x1 - x0) * k) / n + g, b = x0 + ((x1 - x0) * (k + 1)) / n - g, s = z0 + (z1 - z0) * t; flat(a, b, z0, s - g, h, c); flat(a, b, s + g, z1, h, e); }
  }
}"""),
("""if (axis === 'z') m.box(r.x + t * r.w, y - size, r.z, size * 0.95, size, r.d, m.vary(beam, 0.08), { bevel: 0.02 }); else m.box(r.x, y - size, r.z + t * r.d, r.w, size, size * 0.95, m.vary(beam, 0.08), { bevel: 0.02 }); }""",
"""const c = m.vary(beam, 0.08), L = axis === 'z' ? r.d : r.w; m.at(axis === 'z' ? r.x + t * r.w : r.x, y, axis === 'z' ? r.z : r.z + t * r.d, axis === 'z' ? 0 : 90, () => joist(m, L, size, c)); }"""),
("""function ceiling(m, r, color, beam,""","""/** Beam under the ceiling, along z: two sides, two worn edges, the underside. Hangs from y = 0 */
function joist(m, L, s, c) {
  const w = s * 0.475, b = 0.026, l = L / 2, q = (x0, y0, x1, y1, col) => m.quad([x0, y0, l], [x0, y0, -l], [x1, y1, -l], [x1, y1, l], col);
  q(w - b, -s, -(w - b), -s, shade(c, -0.14)); q(w, -s + b, w - b, -s, shade(c, 0.16)); q(-(w - b), -s, -w, -s + b, shade(c, 0.16)); q(w, 0, w, -s + b, c); q(-w, -s + b, -w, 0, c);
}
function ceiling(m, r, color, beam,"""),
("""c, { sides: 12, top: shade(c, 0.2) });
/** Barrel head built into a wall */""","""c, { sides: 9, top: shade(c, 0.2) });
/** Barrel head built into a wall */"""),
("""c, { sides: 7 }); }
      // The landlord over the mantel""","""c, { sides: 6 }); }
      // The landlord over the mantel"""),
])
print('ok')
