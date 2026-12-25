import re
P='/home/games/online/games/rooftails/src/worlds/village/'
def sub(f, pairs):
    s=open(P+f).read()
    for a,b in pairs:
        n=s.count(a)
        if n!=1: raise SystemExit(f'{f}: {n} matches for: {a[:110]}')
        s=s.replace(a,b)
    open(P+f,'w').write(s)

sub('building.js',[
# --- board helper + masonry
("""/** Stones of a wall. deep = how far they stick out, 0 = flat mosaic */
export function masonry(m, x0, x1, y0, y1, { palette = STONES, size = 0.27, row = 0.2, deep = 0.026, joint = '#62594f', moss = 0 } = {}) {""",
"""/** Board or stone on a wall: a front and four slanted edges, no back. Looks bevelled and costs 10 triangles. t = how far it sticks out */
export function board(m, x0, x1, y0, y1, t, color, { z = 0, edge = Math.min(0.014, t * 0.5, (x1 - x0) * 0.2, (y1 - y0) * 0.2), top = color, low = color } = {}) {
  const f = z - t, [a, b, c, d] = [x0 + edge, x1 - edge, y0 + edge, y1 - edge];
  m.quad([b, c, f], [a, c, f], [a, d, f], [b, d, f], low, low, top, top);
  m.quad([x1, y0, z], [x0, y0, z], [a, c, f], [b, c, f], shade(low, -0.34)).quad([x0, y1, z], [x1, y1, z], [b, d, f], [a, d, f], shade(top, 0.2));
  return m.quad([x0, y0, z], [x0, y1, z], [a, d, f], [a, c, f], shade(color, 0.05)).quad([x1, y1, z], [x1, y0, z], [b, c, f], [b, d, f], shade(color, -0.12));
}
/** Stones of a wall. deep = how far they stick out, 0 = flat mosaic. round = edges on all four sides, for places seen from very near */
export function masonry(m, x0, x1, y0, y1, { palette = STONES, size = 0.33, row = 0.245, deep = 0.03, joint = '#62594f', moss = 0, round = false } = {}) {"""),
("""      if (deep) {
        const i = Math.min(0.045, (b - a) * 0.2, (hi - lo) * 0.3), z = -deep * m.rand(0.6, 1.3), j = () => m.rand(-0.008, 0.012), p = [[b - i + j(), lo + i + j()], [a + i + j(), lo + i + j()], [a + i + j(), hi - i + j()], [b - i + j(), hi - i + j()]], o = [[b, lo], [a, lo], [a, hi], [b, hi]], tone = [shade(green, -0.3), shade(green, -0.06), shade(green, 0.2), shade(green, -0.14)];
        m.quad(...p.map(([u, v]) => [u, v, z]), shade(green, -0.05), shade(green, -0.05), shade(green, 0.07), shade(green, 0.07));
        for (let k = 0; k < 4; k++) { const q = (k + 1) % 4; m.quad([o[k][0], o[k][1], 0], [o[q][0], o[q][1], 0], [p[q][0], p[q][1], z], [p[k][0], p[k][1], z], tone[k]); }""",
"""      if (deep) {
        const i = Math.min(0.045, (b - a) * 0.2, (hi - lo) * 0.3), e = round ? i : 0.004, z = -deep * m.rand(0.6, 1.3), j = () => m.rand(-0.008, 0.012), p = [[b - e + j(), lo + i + j()], [a + e + j(), lo + i + j()], [a + e + j(), hi - i + j()], [b - e + j(), hi - i + j()]], o = [[b, lo], [a, lo], [a, hi], [b, hi]], tone = [shade(green, -0.32), shade(green, -0.06), shade(green, 0.22), shade(green, -0.14)];
        m.quad(...p.map(([u, v]) => [u, v, z]), shade(green, -0.06), shade(green, -0.06), shade(green, 0.08), shade(green, 0.08));
        for (let k = 0; k < 4; k += round ? 1 : 2) { const q = (k + 1) % 4; m.quad([o[k][0], o[k][1], 0], [o[q][0], o[q][1], 0], [p[q][0], p[q][1], z], [p[k][0], p[k][1], z], tone[k]); }"""),
# --- casing with boards
("""  m.use('post');
  for (const s of [-1, 1]) m.box(s < 0 ? o.a - wide / 2 + 0.012 : o.b + wide / 2 - 0.012, o.y0 - (low ? 0.02 : 0), -0.012, wide, h + 0.03, 0.055, m.vary(wood, 0.07), { bevel: 0.008 });
  m.use('plank').box(o.c, o.y1 - 0.012, -0.016, o.w + wide * 2 + 0.06, wide * 1.1, 0.066, m.vary(wood, 0.07), { bevel: 0.01 });
  if (low && sill) m.box(o.c, o.y0 - 0.05, -0.02, o.w + wide * 2 + 0.05, 0.056, 0.085, shade(wood, 0.12), { bevel: 0.01 });
  return m;""",
"""  m.use('post');
  for (const s of [-1, 1]) { const x = s < 0 ? o.a - wide / 2 + 0.012 : o.b + wide / 2 - 0.012, y = o.y0 - (low ? 0.02 : 0); board(m, x - wide / 2, x + wide / 2, y, y + h + 0.03, 0.04, m.vary(wood, 0.07), { edge: 0.01 }); }
  const w = o.w / 2 + wide + 0.03;
  board(m.use('plank'), o.c - w, o.c + w, o.y1 - 0.012, o.y1 - 0.012 + wide * 1.1, 0.05, m.vary(wood, 0.07), { edge: 0.012 });
  if (low && sill) board(m, o.c - w, o.c + w, o.y0 - 0.05, o.y0 + 0.006, 0.064, shade(wood, 0.12), { edge: 0.012 });
  return m;"""),
# --- shutters
("""      m.use('paint').box(0, 0, 0, w, h, 0.03, color, { bevel: 0.007 });
      for (const y of [0.1, h - 0.16]) m.box(0, y, -0.018, w - 0.03, 0.06, 0.014, shade(color, -0.18), { bevel: 0 });""",
"""      board(m.use('paint'), -w / 2, w / 2, 0, h, 0.03, color, { z: 0.015, edge: 0.008 });
      for (const y of [0.1, h - 0.16]) board(m, -w / 2 + 0.015, w / 2 - 0.015, y, y + 0.06, 0.01, shade(color, -0.18), { z: -0.015, edge: 0.004 });"""),
("""      m.use('metal').box(s * -(w / 2 - 0.05), h - 0.14, -0.028, 0.09, 0.025, 0.01, C.iron, { bevel: 0 });""",
"""      F(m.use('metal'), s * -(w / 2 - 0.05) - 0.045, s * -(w / 2 - 0.05) + 0.045, h - 0.142, h - 0.116, -0.0265, C.iron);"""),
# --- flower box
("""  m.use('plank').box(o.c, o.y0 - 0.24, -0.05, o.w * 0.94, 0.15, 0.1, wood, { bevel: 0.012 });
  const n = Math.round(o.w * 9);""",
"""  m.use('plank').box(o.c, o.y0 - 0.24, -0.05, o.w * 0.94, 0.15, 0.1, wood, { bevel: 0 });
  const n = Math.round(o.w * 8);"""),
("""    m.use('leaf').ball(x, y - 0.03, -0.055, 0.07, 0.055, 0.05, m.vary(k % 2 ? C.leaf : C.leaf2, 0.1), { sides: 5, rings: 3, jitter: 0.2 });
    m.use('plain').ball(x + m.rand(-0.03, 0.03), y + 0.03, -0.075, 0.042, 0.036, 0.034, m.vary(c, 0.08), { sides: 5, rings: 3, top: shade(c, 0.28) });
    if (k % 3 === 0) { wisp(m.use('leaf'), [x, y - 0.07, -0.1], [x + m.rand(-0.05, 0.05), y - m.rand(0.2, 0.32), -0.108], 0.02, C.leaf2); m.use('plain').ball(x, y - 0.16, -0.106, 0.028, 0.026, 0.018, c, { sides: 5, rings: 3 }); }""",
"""    m.use('leaf').ball(x, y - 0.03, -0.055, 0.085, 0.06, 0.055, m.vary(k % 2 ? C.leaf : C.leaf2, 0.1), { sides: 5, rings: 2, jitter: 0.2 });
    m.use('plain').ball(x + m.rand(-0.03, 0.03), y + 0.03, -0.075, 0.046, 0.038, 0.036, m.vary(c, 0.08), { sides: 5, rings: 2, top: shade(c, 0.28) });
    if (k % 3 === 0) { wisp(m.use('leaf'), [x, y - 0.07, -0.1], [x + m.rand(-0.05, 0.05), y - m.rand(0.2, 0.32), -0.108], 0.02, C.leaf2); m.use('plain').ball(x, y - 0.16, -0.106, 0.03, 0.028, 0.018, c, { sides: 4, rings: 2 }); }"""),
# --- door leaf
("""    const n = 5; for (let k = 0; k < n; k++) m.use('post').box((k - 2) * (w / n), 0.01, -0.01, w / n - 0.012, h - 0.02, 0.034, m.vary(color, 0.1), { bevel: 0.006 });""",
"""    const n = 5; for (let k = 0; k < n; k++) board(m.use('post'), (k - 2.5) * (w / n) + 0.006, (k - 1.5) * (w / n) - 0.006, 0.01, h - 0.01, 0.014, m.vary(color, 0.1), { z: -0.014, edge: 0.008 });"""),
# --- strut
("""  m.use('post').at(a[0], a[1], z, { roll: (Math.atan2(-dx, dy) * 180) / Math.PI }, () => m.box(0, 0, 0, w, l, d, m.vary(color, 0.09), { bevel: 0.01 }));""",
"""  m.use('post').at(a[0], a[1], z, { roll: (Math.atan2(-dx, dy) * 180) / Math.PI }, () => board(m, -w / 2, w / 2, 0, l, d, m.vary(color, 0.09), { z: d / 2, edge: 0.012 }));"""),
# --- caps of dry walls without undersides
("""      taper(m.use('stone'), x + w / 2, s.h - top - 0.012, 0, w - 0.012, D + 0.05, top + 0.012 + lift, w - 0.05, D - 0.01, shade(green, -0.04), { top: shade(green, 0.14), bottom: shade(green, -0.3) });""",
"""      taper(m.use('stone'), x + w / 2, s.h - top - 0.012, 0, w - 0.012, D + 0.05, top + 0.012 + lift, w - 0.05, D - 0.01, shade(green, -0.04), { top: shade(green, 0.14), bottom: shade(green, -0.3), under: false });"""),
("""  const alongX = s.w >= s.d, L = alongX ? s.w : s.d, D = alongX ? s.d : s.w, top = cap ? 0.1 : 0, body = D - 0.05, o = { palette, moss, size, deep };""",
"""  const alongX = s.w >= s.d, L = alongX ? s.w : s.d, D = alongX ? s.d : s.w, top = cap ? 0.1 : 0, body = D - 0.05, o = { palette, moss, size, deep }, far = (l) => F(m.use('stone'), -l / 2, l / 2, -0.03, s.h - top, 0, shade(palette[0], -0.3), shade(palette[0], -0.1));"""),
("""    if (!skip.includes(names[0])) m.at(0, 0, -body / 2, 0, () => masonry(m, -L / 2, L / 2, -0.03, s.h - top, o));
    if (!skip.includes(names[1])) m.at(0, 0, body / 2, 180, () => masonry(m, -L / 2, L / 2, -0.03, s.h - top, o));""",
"""    if (!skip.includes(names[0])) m.at(0, 0, -body / 2, 0, () => (plain.includes(names[0]) ? far(L) : masonry(m, -L / 2, L / 2, -0.03, s.h - top, o)));
    if (!skip.includes(names[1])) m.at(0, 0, body / 2, 180, () => (plain.includes(names[1]) ? far(L) : masonry(m, -L / 2, L / 2, -0.03, s.h - top, o)));"""),
("""export function dryWall(m, s, { palette = STONES, moss = 0.32, cap = true, skip = '', size = 0.27, deep = 0.03 } = {}) {""",
"""export function dryWall(m, s, { palette = STONES, moss = 0.32, cap = true, skip = '', plain = '', size = 0.33, deep = 0.034 } = {}) {"""),
("""/** Dry stone wall that stands free. s = solid of the layout. skip = faces nobody sees, as 'n', 's', 'e', 'w' */""",
"""/** Dry stone wall that stands free. s = solid of the layout. skip = faces nobody sees, plain = faces only seen from outside the map, as 'n', 's', 'e', 'w' */"""),
# --- roof
("""slope = Math.hypot(run, run * pitch), rows = Math.round(slope / (kind === 'thatch' ? 0.42 : 0.27)), nz""",
"""slope = Math.hypot(run, run * pitch), rows = Math.round(slope / { tile: 0.38, slate: 0.36, shingle: 0.36, thatch: 0.5 }[kind]), nz"""),
("""  const w0 = { tile: 0.25, slate: 0.3, shingle: 0.22, thatch: 0.34 }[kind], th = kind === 'thatch' ? 0.1 : 0.042;""",
"""  const w0 = { tile: 0.36, slate: 0.38, shingle: 0.32, thatch: 0.52 }[kind], th = kind === 'thatch' ? 0.11 : 0.055;"""),
("""        if (s > 0) m.tri(U, M, A, shade(c, -0.45), shade(c, -0.2), shade(c, -0.35)).tri(U, V, M, shade(c, -0.45), shade(c, -0.45), shade(c, -0.2)).tri(V, B, M, shade(c, -0.45), shade(c, -0.35), shade(c, -0.2));
        else m.tri(U, A, M, shade(c, -0.45), shade(c, -0.35), shade(c, -0.2)).tri(U, M, V, shade(c, -0.45), shade(c, -0.2), shade(c, -0.45)).tri(V, M, B, shade(c, -0.45), shade(c, -0.2), shade(c, -0.35));""",
"""        if (s > 0) m.tri(U, V, M, shade(c, -0.45), shade(c, -0.45), shade(c, -0.2)); // rounded front edge of the tile, seen from below
        else m.tri(U, M, V, shade(c, -0.45), shade(c, -0.2), shade(c, -0.45));"""),
("""  const caps = Math.round((2 * X) / 0.36);""","""  const caps = Math.round((2 * X) / 0.46);"""),
("""kind === 'thatch' ? 0.17 : 0.105, m.vary(palette[k % palette.length], 0.1), { r1: kind === 'thatch' ? 0.16 : 0.09, sides: 7 }); }""",
"""kind === 'thatch' ? 0.17 : 0.115, m.vary(palette[k % palette.length], 0.1), { r1: kind === 'thatch' ? 0.16 : 0.095, sides: 6, ends: k === 0 || k === caps - 1 }); }"""),
("""    const n = Math.round((2 * X) / 0.62);""","""    const n = Math.round((2 * X) / 0.72);"""),
# --- chimney flat above
("""masonry(m, -l / 2, l / 2, 0, h, { palette, row: 0.17, size: 0.22, deep: 0.02 }));""",
"""masonry(m, -l / 2, l / 2, 0, h, { palette, row: 0.23, size: 0.3, deep: 0 }));"""),
# --- hearth keeps full stones
("""    if (style === 'stone') masonry(m, a, b, c, e, { palette, size: 0.24, row: 0.18, deep: 0.03 });""",
"""    if (style === 'stone') masonry(m, a, b, c, e, { palette, size: 0.27, row: 0.2, deep: 0.03, round: true });"""),
# --- braid
("""m.vary(color, 0.12), { sides: 5, rings: 4, top: shade(color, 0.25) });
}""",
"""m.vary(color, 0.12), { sides: 5, rings: 2, top: shade(color, 0.25) });
}"""),
("""if (bloomColor && k % 2) m.use('plain').ball(x + Math.sin(a) * r, y - 0.31 - (k % 3) * 0.05, z + Math.cos(a) * r, 0.022, 0.03, 0.022, bloomColor, { sides: 5, rings: 3 }).use('leaf'); }""",
"""if (bloomColor && k % 2) m.use('plain').ball(x + Math.sin(a) * r, y - 0.31 - (k % 3) * 0.05, z + Math.cos(a) * r, 0.024, 0.032, 0.024, bloomColor, { sides: 4, rings: 2 }).use('leaf'); }"""),
# --- rug fringe
("""for (let k = 0; k < e; k++) m.box(s * (w / 2 + 0.03), 0.002, ((k + 0.5) / e - 0.5) * d, 0.06, 0.006, 0.02, k % 2 ? b : C.cream, { bevel: 0 });""",
"""for (let k = 0; k < e; k++) { const q = ((k + 0.5) / e - 0.5) * d; f(s * (w / 2 + 0.03) - 0.03, q - 0.011, s * (w / 2 + 0.03) + 0.03, q + 0.011, k % 2 ? b : C.cream, 0.008); }"""),
])
# taper with under option
sub('shapes.js',[
("""export function taper(m, x, y, z, w, d, h, w1, d1, color, { sx = 0, sz = 0, top = color, bottom = color } = {}) {""",
"""export function taper(m, x, y, z, w, d, h, w1, d1, color, { sx = 0, sz = 0, top = color, bottom = color, under = true } = {}) {"""),
("""  m.quad(hi[0], hi[1], hi[2], hi[3], top);
  return m.quad(lo[3], lo[2], lo[1], lo[0], bottom);
}""",
"""  m.quad(hi[0], hi[1], hi[2], hi[3], top);
  return under ? m.quad(lo[3], lo[2], lo[1], lo[0], bottom) : m;
}"""),
])
print('ok')
