P='/home/games/online/games/rooftails/src/worlds/village/'
def sub(f, pairs):
    s=open(P+f).read()
    for a,b in pairs:
        n=s.count(a)
        if n!=1: raise SystemExit(f'{f}: {n} matches for: {a[:130]}')
        s=s.replace(a,b)
    open(P+f,'w').write(s)
sub('scene.js',[
("""import { arc, around, chimney, dryWall, face,""","""import { arc, around, board, chimney, dryWall, face,"""),
# steps
("""y = f.y + (rise * (k + 0.5)) / n, c = (k + 0.5) * run, x = alongX ? x0 + c : (x0 + x1) / 2, z = alongX ? (z0 + z1) / 2 : z0 + c, parts = Math.max(2, Math.round(W / 0.95));
    for (let p = 0; p < parts; p++) {
      const q = ((p + 0.5) / parts - 0.5) * W, w = W / parts - 0.012, col = m.vary(k % 3 ? '#b3a48e' : '#a59a8a', 0.1), up = rise > 0 ? 1 : -1;
      m.use('stone').box(x + (alongX ? -up * 0.03 : q), y - 0.34, z + (alongX ? q : -up * 0.03), alongX ? run + 0.06 : w, 0.34, alongX ? w : run + 0.06, col, { bevel: 0.022, bottom: shade(col, -0.35), top: shade(col, 0.08) });
    }""",
"""y = f.y + (rise * (k + 0.5)) / n, c = (k + 0.5) * run, x = alongX ? x0 + c : (x0 + x1) / 2, z = alongX ? (z0 + z1) / 2 : z0 + c, parts = Math.max(2, Math.round(W / 1.05)), up = rise > 0 ? 1 : -1;
    // Every slab: tread, worn edge, riser. Looks downhill, which is -z in its own frame
    m.use('stone').at(x, 0, z, alongX ? (up > 0 ? 90 : -90) : up > 0 ? 0 : 180, () => {
      for (let p = 0; p < parts; p++) {
        const a = (p / parts - 0.5) * W + 0.006, b = ((p + 1) / parts - 0.5) * W - 0.006, col = m.vary(k % 3 ? '#b3a48e' : '#a59a8a', 0.1), h = y + m.rand(-0.006, 0.006), F = -run / 2 - 0.06, B = run / 2 + 0.01, e = 0.026, r = Math.abs(rise) / n + 0.05;
        m.quad([a, h, B], [b, h, B], [b, h, F + e], [a, h, F + e], shade(col, 0.02), shade(col, 0.02), shade(col, 0.1), shade(col, 0.1));
        m.quad([a, h, F + e], [b, h, F + e], [b, h - e, F], [a, h - e, F], shade(col, 0.26)).quad([b, h - r, F], [a, h - r, F], [a, h - e, F], [b, h - e, F], shade(col, -0.4), shade(col, -0.4), shade(col, -0.08), shade(col, -0.08));
      }
    });"""),
# bridge boards
("""m.use('beam').box(x, Y(x) - 0.055, zc + m.rand(-0.03, 0.03), L / n - 0.014, 0.056, W + 0.05, m.vary('#a07850', 0.18), { roll: a + m.rand(-0.7, 0.7), bevel: 0.008, top: m.vary('#b58d62', 0.12) }); }""",
"""const c = m.vary('#a07850', 0.18); m.use('beam').at(x, Y(x) - 0.055, zc + m.rand(-0.03, 0.03), { roll: a + m.rand(-0.7, 0.7) }, () => taper(m, 0, 0, 0, L / n - 0.008, W + 0.05, 0.056, L / n - 0.026, W + 0.03, c, { top: m.vary('#b58d62', 0.12), bottom: shade(c, -0.3) })); }"""),
("""{ m.use('post').box(X(k), Y(X(k)) - 0.2, z, 0.1, 1.02, 0.1, m.vary(C.oak, 0.1), { bevel: 0.016 }); taper(""","""{ m.use('post').rod([X(k), Y(X(k)) - 0.2, z], [X(k), Y(X(k)) + 0.82, z], 0.06, m.vary(C.oak, 0.1), { sides: 6, ends: false }); taper("""),
# cheek
("""    m.use('stone').box(s.x, s.y - 0.1, s.z, s.w, s.h, s.d - 0.01, shade(c, -0.05), { bevel: 0.02, bottom: shade(c, -0.35) }).box(s.x, s.y + s.h - 0.1, s.z, s.w + 0.06, 0.1, s.d + 0.03, shade(c, 0.1), { bevel: 0.022 });""",
"""    taper(m.use('stone'), s.x, s.y - 0.1, s.z, s.w + 0.03, s.d - 0.01, s.h, s.w - 0.01, s.d - 0.01, shade(c, -0.05), { bottom: shade(c, -0.35), under: false });
    taper(m, s.x, s.y + s.h - 0.1, s.z, s.w + 0.07, s.d + 0.03, 0.03, s.w + 0.07, s.d + 0.03, shade(c, -0.12), { under: false }); taper(m, s.x, s.y + s.h - 0.07, s.z, s.w + 0.07, s.d + 0.03, 0.07, s.w, s.d - 0.03, shade(c, 0.12), { under: false, top: shade(c, 0.14) });"""),
# apples and cones on the ground
("""0.055, 0.05, 0.055, s.x < -15 ? '#c8372c' : '#dba53a', { sides: 5, rings: 4 }); } },""","""0.055, 0.05, 0.055, s.x < -15 ? '#c8372c' : '#dba53a', { sides: 5, rings: 2, top: s.x < -15 ? '#e8705a' : '#f2cc6a' }); } },"""),
("""0.045, 0.035, 0.06, '#7a5236', { sides: 5, rings: 4 }); } },""","""0.045, 0.035, 0.06, '#7a5236', { sides: 5, rings: 2 }); } },"""),
# well
("""      for (let j = 0; j < 4; j++) for (let k = 0; k < n; k++) { const a = ((k + (j % 2) * 0.5) / n) * 360, q = (a * Math.PI) / 180, c = m.vary(WARM[(k * 3 + j * 5) % 6], 0.1); m.use('stone').at(Math.sin(q) * (r - 0.1), s.y + j * 0.155, Math.cos(q) * (r - 0.1), a, () => m.box(0, 0, 0, ((TAU * r) / n) * 0.98, 0.15, 0.2, j === 0 && k % 3 === 0 ? mix(c, C.moss, 0.5) : c, { bevel: 0.022 })); }
      for (let k = 0; k < n; k++) { const a = (k / n) * 360, q = (a * Math.PI) / 180, c = m.vary('#c4b498', 0.08); m.use('stone').at(Math.sin(q) * (r - 0.11), s.y + 0.62, Math.cos(q) * (r - 0.11), a, () => m.box(0, 0, 0, ((TAU * r) / n) * 1.0, 0.1, 0.28, c, { bevel: 0.024 })); }""",
"""      const seg = 2 * (r - 0.02) * Math.tan(Math.PI / n);
      m.use('stone').lathe(0, s.y - 0.05, 0, [[0, r - 0.03], [0.68, r - 0.03]], '#62594f', { sides: n, open: true, phase: 0.5 });
      for (let j = 0; j < 4; j++) for (let k = 0; k < n; k++) { const c = m.vary(WARM[(k * 3 + j * 5) % 6], 0.1); m.at(0, s.y + j * 0.155, 0, ((k + (j % 2) * 0.5) / n) * 360 + 180, () => board(m, -seg / 2 + 0.006, seg / 2 - 0.006, 0.004, 0.15, 0.036, j === 0 && k % 3 === 0 ? mix(c, C.moss, 0.5) : c, { z: -(r - 0.03) + 0.01, edge: 0.022, low: shade(c, -0.08), top: shade(c, 0.08) })); }
      for (let k = 0; k < n; k++) { const c = m.vary('#c4b498', 0.08); m.at(0, s.y + 0.62, 0, (k / n) * 360, () => taper(m, 0, 0, r - 0.11, seg * 0.97, 0.3, 0.1, seg * 0.9, 0.25, c, { top: shade(c, 0.12), bottom: shade(c, -0.25) })); }"""),
# logs
("""m.use('beam').rod([x, y, -D / 2 + 0.03 + z], [x, y, D / 2 - 0.03 + z], q, m.vary(k % 4 ? C.bark : '#d9cdb8', 0.14), { sides: 6, end: m.vary(C.cut, 0.12) }); } }""",
"""const c = m.vary(k % 4 ? C.bark : '#d9cdb8', 0.14), e = m.vary(C.cut, 0.12); m.use('beam').at(x, y, 0, 0, () => { for (const [side, yaw] of [[1, 0], [-1, 180]]) if (side === front) m.at(0, 0, 0, yaw, () => { m.use('beam').rod([0, 0, D / 2 - 0.3 + z], [0, 0, D / 2 - 0.03 + z], q, c, { sides: 6, end: e }); }); }); } }
      m.use('plain').box(0, 0, 0, L - 0.12, s.h - 0.16, D * 0.42, '#3a2a20', { bevel: 0 });"""),
("""    const alongX = s.w > s.d, L = s.w, D = s.d; void alongX;""","""    const L = s.w, D = s.d, front = 1; // both piles stand with their back to a wall in the north"""),
("""m.use('plank').box((k - 3) * (L / 7), s.h - 0.13, 0, L / 7 - 0.012, 0.045, D + 0.16, m.vary('#8a6a4c', 0.16), { pitch: 6, bevel: 0.008 });""","""m.use('beam').box((k - 3) * (L / 7), s.h - 0.13, 0, L / 7 - 0.012, 0.045, D + 0.16, m.vary('#8a6a4c', 0.16), { pitch: 6, bevel: 0 });"""),
# haystack
("""      for (let k = 0; k < 240; k++) {""","""      for (let k = 0; k < 150; k++) {"""),
("""], 0.015, k % 3 ? '#e8c468' : k % 2 ? '#c99a3c' : '#f4dc94'); }""","""], 0.02, k % 3 ? '#e8c468' : k % 2 ? '#c99a3c' : '#f4dc94'); }"""),
# tower
("""        m.use('stone').box(0, 2.55, -0.02, w + 0.14, 0.14, 0.12, '#cbb896', { bevel: 0.02 }).box(0, low - 0.1, -0.05, w + 0.24, 0.2, 0.2, '#cbb896', { bevel: 0.03 });
        for (const e of [-1, 1]) for (let k = 0; k < 9; k++) m.box(e * (w / 2 - (k % 2 ? 0.15 : 0.22)), 0.02 + k * 0.68, -0.018, k % 2 ? 0.32 : 0.46, 0.32, 0.06, m.vary('#cbb896', 0.06), { bevel: 0.018 });""",
"""        board(m.use('stone'), -w / 2 - 0.07, w / 2 + 0.07, 2.55, 2.69, 0.08, '#cbb896', { edge: 0.025 }); board(m, -w / 2 - 0.12, w / 2 + 0.12, low - 0.1, low + 0.1, 0.15, '#cbb896', { edge: 0.03 });
        for (const e of [-1, 1]) for (let k = 0; k < 9; k++) { const x = e * (w / 2 - (k % 2 ? 0.15 : 0.22)), q = k % 2 ? 0.16 : 0.23; board(m, x - q, x + q, 0.02 + k * 0.68, 0.34 + k * 0.68, 0.048, m.vary('#cbb896', 0.06), { edge: 0.02 }); }"""),
("""for (let k = 0; k < 5; k++) m.box((k - 2) * 0.216, 0.03, 0.005, 0.2, 1.84, 0.05, m.vary('#8f3a2c', 0.1), { bevel: 0.01 });""","""for (let k = 0; k < 5; k++) board(m, (k - 2) * 0.216 - 0.1, (k - 2) * 0.216 + 0.1, 0.03, 1.87, 0.03, m.vary('#8f3a2c', 0.1), { z: 0.012, edge: 0.01 });"""),
("""m.use('stone').box(Math.cos(a) * 0.7, 1.72 + Math.sin(a) * 0.42, -0.03, 0.2, 0.22, 0.12, m.vary('#cbb896', 0.08), { roll: (a * 180) / Math.PI - 90, bevel: 0.02 }); }""","""m.use('stone').at(Math.cos(a) * 0.7, 1.72 + Math.sin(a) * 0.42, 0, { roll: (a * 180) / Math.PI - 90 }, () => board(m, -0.1, 0.1, 0, 0.22, 0.09, m.vary('#cbb896', 0.08), { edge: 0.02 })); }"""),
("""for (let k = 0; k < 8; k++) m.use('post').box((k - 3.5) * 0.29, 0.2, 0.06, 0.1, 0.5, 0.05, m.vary(C.honey, 0.1), { bevel: 0.01 });""","""for (let k = 0; k < 8; k++) m.use('post').box((k - 3.5) * 0.29, 0.2, 0.06, 0.1, 0.5, 0.05, m.vary(C.honey, 0.1), { bevel: 0 });"""),
("""m.use('plank').box(0, 0.1, 0.06, 2.4, 0.12, 0.12, C.oak, { bevel: 0.02 }).box(0, 0.68, 0.06, 2.4, 0.1, 0.1, C.oak, { bevel: 0.02 })""","""m.use('plank').box(0, 0.1, 0.06, 2.4, 0.12, 0.12, C.oak, { bevel: 0 }).box(0, 0.68, 0.06, 2.4, 0.1, 0.1, C.oak, { bevel: 0 })"""),
("""()=> m.box""","""()=> m.box""") if False else ("""m.use('plain').at(Math.sin(a) * 0.53, 4.4 + Math.cos(a) * 0.53, -0.082, { roll: (-a * 180) / Math.PI }, () => m.box(0, -0.06, 0, k % 3 ? 0.03 : 0.055, 0.12, 0.012, '#3a2a22', { bevel: 0 })); }""","""m.use('plain').at(Math.sin(a) * 0.53, 4.4 + Math.cos(a) * 0.53, -0.09, { roll: (-a * 180) / Math.PI }, () => { const w = k % 3 ? 0.015 : 0.028; face(m, -w, w, -0.06, 0.06, 0, '#3a2a22'); }); }"""),
# gate wings
("""m.use('post').box((k - 3) * 0.222, 0, 0, 0.205, 1.86 + Math.sin(((x > 0 ? 6 - k : k) / 6) * 1.5) * 0.28, 0.06, m.vary('#a5673a', 0.12), { bevel: 0.01 });""","""{ const h = 1.86 + Math.sin(((x > 0 ? 6 - k : k) / 6) * 1.5) * 0.28, c = m.vary('#a5673a', 0.12); for (const yaw of [0, 180]) m.use('post').at((k - 3) * 0.222, 0, 0, yaw, () => board(m, -0.108, 0.108, 0, h, 0.03, c, { edge: 0.014 })); }"""),
])
print('ok')
