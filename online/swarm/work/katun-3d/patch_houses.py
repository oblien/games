p='/home/games/online/games/katun-3d/src/engine/buildings.js'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1, a[:80]
    s=s.replace(a,b) if n==0 else s.replace(a,b,n)
# walls: pillow stones, fewer and larger
rep('''    let S = d ? 7 : 5;
    for (let T = 0; T < S; T++)''','''    let S = d ? 6 : 5;
    for (let T = 0; T < S; T++)''')
rep('''          let A = Math.min(y + 0.013, E + 0.346 + s() * 0.653),''','''          let A = Math.min(y + 0.013, E + 0.46 + s() * 0.7);
          if (y - A < 0.26) A = y + 0.013;
          let''')
rep('''          t.box(
            P ? (f - 0.025) * M : _,
            (T + 0.5) * I,
            P ? _ : (m - 0.023) * M,
            P ? 0.19 : $,
            I - 0.028,
            P ? $ : 0.18,
            k,
            0,
            tint(k, 0.19),
          );''','''          t.pillow(P ? f * M : _, (T + 0.5) * I, P ? _ : m * M, $, I - 0.028, 0.075, P ? (M > 0 ? 1 : 3) : M > 0 ? 0 : 2, k, tint(k, 0.19), tint(k, -0.3));''')
# gable boards
rep("for (let T = 0; T < (a ? 2 : 7); T++) {\n      let P = a ? 2 : 7,","for (let T = 0; T < (a ? 2 : 5); T++) {\n      let P = a ? 2 : 5,")
# roof
rep('''    h = o ? 1 : 6,
    f = o ? 7 : Math.min(15, Math.floor(n * 8.25)),''','''    h = o ? 2 : 6,
    f = o ? 4 : Math.min(10, Math.floor(n * 5)),''')
a=s.index("        t.quad(u(k, A, 0.029), Z, X, O, oe, tint(y, -0.094), tint(y, 0.15), y);"); b=s.index("      }\n    }\n    t.finish = FINISH.crossbeam;\n    t.rod(u(1, -n - 0.08, -0.043)")
s=s[:a]+'''        t.quad(u(k, A, 0.029), Z, X, O, oe, tint(y, -0.094), tint(y, 0.2), y);
        t.quad(Z, u(k, _, 0.03), q, X, oe, oe, y, tint(y, 0.2));
        if (!o || T === h - 1) t.quad(O, q, u($, _, 0), u($, A, 0), tint(y, 0.1), tint(y, 0.1), SHADOW, SHADOW);
'''+s[b:]
rep('''    t.rod(u(1, -n - 0.08, -0.043), u(1, n + 0.08, -0.043), 0.101, 0.099, 6763027, 7, PALETTE.cut);''','''    t.rod(u(1, -n - 0.08, -0.043), u(1, n + 0.08, -0.043), 0.101, 0.099, 6763027, 4, PALETTE.cut);''')
rep('''        (t.rod(u(0, M, 0.077), u(1.053, M, 0.061), 0.114, 0.104, 10376229, 7, PALETTE.cut),
          t.rod(u(0, M, -0.071), u(1.038, M, -0.067), 0.079, 0.071, 5777688, 5),
          !o)''','''        (t.rod(u(0, M, 0.05), u(1.053, M, 0.04), 0.13, 0.12, 10376229, o ? 4 : 5, PALETTE.cut),
          false)''')
rep('''      for (let v = 0; v < 7; v++) {
        let M = (n * (v - 3)) / 3.41;
        t.rod(u(0.755, M, -0.123), u(1.027, M, -0.117), 0.091, 0.073, BEAM, 5, PALETTE.cut);
      }''','''      for (let v = 0; v < 5; v++) {
        let M = (n * (v - 2)) / 2.3;
        t.rod(u(0.755, M, -0.123), u(1.027, M, -0.117), 0.1, 0.085, BEAM, 3, PALETTE.cut);
      }''')
rep("let g = o ? 1 : Math.round(n * 4);","let g = o ? 1 : Math.round(n * 3);")
rep('''      9,
      7353628,
    );
  }
  t.finish = l;''','''      o ? 5 : 6,
      7353628,
    );
  }
  t.finish = l;''')
# window
a=s.index("  for (let o of SIDES) {\n    for (let d = -1; d <= 1; d++)\n      s.box(o * 0.494 + d * 0.088"); b=s.index("  if (r) {\n    s.finish = FINISH.plank;\n    s.box(0, -0.411")
s=s[:a]+'''  for (let o of SIDES) {
    s.pillow(o * 0.494, 0.032, 0.044, 0.27, 0.72, 0.05, 0, 2581842, tint(2581842, 0.16), 1454379);
    for (let d of [-0.23, 0.27]) s.quad([o * 0.494 - 0.12, d - 0.03, 0.1], [o * 0.494 + 0.12, d - 0.03, 0.1], [o * 0.494 + 0.12, d + 0.03, 0.1], [o * 0.494 - 0.12, d + 0.03, 0.1], 1454379);
  }
'''+s[b:]
rep('''    for (let d = 0; d < 10; d++) {
      let c = (d - 4.5) * 0.102,
        l = o() * 0.122;
      addFern(s, c, -0.338, 0.267, 0.125 + l * 0.49, d % 2 ? 6525489 : 3499571, 5);
      s.oval(''','''    for (let d = 0; d < 6; d++) {
      let c = (d - 2.5) * 0.17,
        l = o() * 0.122;
      s.finish = FINISH.turf;
      if (d % 2 === 0) addFern(s, c + 0.08, -0.338, 0.267, 0.17 + l * 0.49, d % 4 ? 0x90a040 : 0x508040, 4);
      s.finish = FINISH.plain;
      s.oval(''')
rep('''        0.06,
        0.055,
        0.071,
        pick([14690842, 16742484, 16704175], o),
        6,
        3,
        0.12,
      );''','''        0.085,
        0.075,
        0.09,
        pick([14690842, 16742484, 16704175], o),
        4,
        2,
      );''')
# lantern: fewer sides
a=s.index("export function addLantern"); b=s.index("export function addBarrel")
l=s[a:b].replace("    16760388,\n    8,\n  );","    16760388,\n    5,\n  );").replace("    [IRON, BRASS, IRON],\n    8,\n  );","    [IRON, BRASS, IRON],\n    5,\n  );").replace("    [IRON, BRASS, 8145196, IRON],\n    8,\n  );","    [IRON, BRASS, 8145196, IRON],\n    5,\n  );").replace("0.016, IRON, 5);","0.016, IRON, 3);").replace("for (let o = 0; o < 7; o++)\n    s.push([0.087 * Math.cos((o * TAU) / 12), 0.328 + 0.115 * Math.sin((o * TAU) / 12), 0]);\n  r.line(s, 0.014, IRON, 4);","for (let o = 0; o < 4; o++)\n    s.push([0.087 * Math.cos((o * TAU) / 6), 0.328 + 0.115 * Math.sin((o * TAU) / 6), 0]);\n  r.line(s, 0.016, IRON, 3);")
s=s[:a]+l+s[b:]
# paving
rep('''  for (let d = 0; d < 22; d++) {
    let c = d * 2.4,
      l = Math.sqrt(d / 22),''','''  for (let d = 0; d < 14; d++) {
    let c = d * 2.4,
      l = Math.sqrt(d / 14),''')
rep("m = (0.16 + 0.168 * s()) * (1.33 - l * 0.4),","m = (0.2 + 0.19 * s()) * (1.33 - l * 0.4),")
rep("h, f, s(), 6),\n      p = b.map(([v, , M]) => [v, -0.109, M]),\n      u =","h, f, s(), 5),\n      u =")
rep("    t.join(p, b, tint(g, -0.31));\n    t.join(b, u, g, tint(g, 0.26));","    t.join(b.map(([v, , M]) => [v, -0.02, M]), u, tint(g, -0.25), tint(g, 0.2));")
# plants at the wall
rep("      for (let T = 0; T < 12; T++) {\n        let P = S * (f + 0.111 + M.rand() * 0.22),","      for (let T = 0; T < 7; T++) {\n        let P = S * (f + 0.111 + M.rand() * 0.22),")
rep("          addFern(t, P, 0.014, y, 0.193 + M.rand() * 0.261, T % 2 ? e.moss : e.green, 8);\n          if (T % 2 === 0) {\n            addFlower(t, P, 0.018, y, 0.326 + M.rand() * 0.179, M, true);\n          }","          t.finish = FINISH.turf;\n          addFern(t, P, 0.014, y, 0.25 + M.rand() * 0.28, T % 2 ? 0x808040 : 0x306040, 6);\n          t.finish = FINISH.plain;\n          if (T % 2 === 0) {\n            addFlower(t, P, 0.018, y, 0.36 + M.rand() * 0.2, M);\n            addFlower(t, P + S * 0.12, 0.018, y + 0.14, 0.3 + M.rand() * 0.2, M);\n          }")
rep("        if (T % 3 === 0) {\n          addRock(t, P, -0.079, y,","        if (T % 4 === 0) {\n          addRock(t, P, -0.079, y,")
# chimney: 5 courses
rep('''      for (let M = 0; M < 7; M++)
        for (let S of SIDES) {
          let T = M % 2 === 0;
          t.box(
            0.826 + (T ? 0.143 * S : 0),
            g - 0.977 + M * 0.207,
            -0.722 + (T ? 0 : 0.143 * S),
            T ? 0.277 : 0.572,
            0.196,
            T ? 0.578 : 0.277,
            STONES[(M * 11 + S + 6) % 6],
          );
        }''','''      for (let M = 0; M < 5; M++)
        for (let S = 0; S < 4; S++) {
          let c = [0, 1, 0, -1][S], q = [1, 0, -1, 0][S], v = STONES[(M * 11 + S * 7) % 6];
          t.pillow(0.826 + c * 0.25, g - 0.93 + M * 0.3, -0.722 + q * 0.25, 0.5, 0.27, 0.05, S, v, tint(v, 0.2), tint(v, -0.25));
        }''')
rep("    for (let M = 0; M < 4; M++)\n      t.box(0.826, g - 0.801 + 0.369 * M, -0.722, 0.543, 0.064, 0.541, 7823434);\n","")
# porch boards
rep('''    for (let S = -6; S <= 6; S++)
      t.box(
        S * 0.277,
        M,
        m + 0.421,
        0.27,''','''    for (let S = -4; S <= 4; S++)
      t.box(
        S * 0.41,
        M,
        m + 0.421,
        0.4,''')
rep("    for (let S = -4; S <= 4; S++) t.box(S * 0.414, M - 0.091, m + 0.924, 0.067, 0.133, 0.163, PALETTE.cut);","    for (let S = -2; S <= 2; S++) t.box(S * 0.8, M - 0.091, m + 0.924, 0.09, 0.133, 0.163, PALETTE.cut);")
# barrel
rep("  let d = 12,\n    c = (h, f) => s.ring(h, f, f, 0, 0, 0, d),","  let d = 9,\n    c = (h, f) => s.ring(h, f, f, 0, 0, 0, d),")
rep('''  for (let h = 0; h < d; h++)
    for (let f = 1; f < l.length; f++) {
      let m = l[f - 1][h],
        g = l[f][h],
        b = (p, u) => [p[0] * 1.007 + u * p[2], p[1], p[2] * 1.007 - u * p[0]];
      s.quad(b(m, -0.017), b(m, 0.017), b(g, 0.017), b(g, -0.017), 5320480);
    }
''','')
rep("    if (h === 0.69) {\n      s.join(c(h + 0.026, 0.241), c(h - 0.023, 0.241), IRON);\n    }\n","")
open('/tmp/claude-0/s/473610495019/scratchpad/work/katun-3d/buildings.mjs','w').write(s)
